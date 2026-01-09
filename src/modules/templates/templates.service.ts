import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MessageGateway } from '../websocket/message.gateway';
import { TemplateCategory, TemplateStatus } from '../../common/enums';

@Injectable()
export class TemplatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsappService,
    private readonly websocketGateway: MessageGateway,
  ) {}

  async create(clientId: string, dto: {
    name: string;
    category: TemplateCategory;
    language?: string;
    headerType?: string;
    headerContent?: string;
    bodyText: string;
    footerText?: string;
    variables?: any;
    hasButtons?: boolean;
    buttons?: any;
    mediaUrl?: string;
    mediaType?: string;
  }) {
    // Check plan limits
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
      include: { plan: true },
    });

    if (!client) {
      throw new BadRequestException('Client not found');
    }

    const templateCount = await this.prisma.template.count({
      where: { clientId },
    });

    if (templateCount >= client.plan.maxTemplates) {
      throw new BadRequestException(
        `Template limit reached (${client.plan.maxTemplates}). Upgrade your plan.`,
      );
    }

    return this.prisma.template.create({
      data: {
        clientId,
        name: dto.name,
        category: dto.category,
        language: dto.language || 'en',
        headerType: dto.headerType,
        headerContent: dto.headerContent,
        bodyText: dto.bodyText,
        footerText: dto.footerText,
        variables: dto.variables,
        hasButtons: dto.hasButtons || false,
        buttons: dto.buttons,
        mediaUrl: dto.mediaUrl,
        mediaType: dto.mediaType,
        status: TemplateStatus.PENDING,
      },
    });
  }

  async findAll(clientId: string, filters: {
    page?: number;
    limit?: number;
    category?: TemplateCategory;
    status?: TemplateStatus;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { clientId };

    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { bodyText: { contains: filters.search } },
      ];
    }

    const [templates, total] = await Promise.all([
      this.prisma.template.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.template.count({ where }),
    ]);

    return {
      data: templates,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, clientId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.clientId !== clientId) {
      throw new ForbiddenException('Access denied');
    }

    return template;
  }

  async update(id: string, clientId: string, dto: any) {
    const template = await this.findOne(id, clientId);

    if (template.status === TemplateStatus.APPROVED) {
      throw new BadRequestException('Cannot update approved template');
    }

    return this.prisma.template.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string, clientId: string) {
    await this.findOne(id, clientId);

    // Check if template is used in any campaigns
    const campaignCount = await this.prisma.campaign.count({
      where: { templateId: id },
    });

    if (campaignCount > 0) {
      throw new BadRequestException(
        `Cannot delete template used in ${campaignCount} campaigns`,
      );
    }

    return this.prisma.template.delete({
      where: { id },
    });
  }

  async submitForVerification(id: string, clientId: string) {
    const template = await this.findOne(id, clientId);

    if (template.status !== TemplateStatus.PENDING) {
      throw new BadRequestException('Template is not in pending status');
    }

    // Get client WhatsApp config
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!client?.whatsappBusinessApiToken || !client?.whatsappBusinessAccountId) {
      throw new BadRequestException(
        'WhatsApp API credentials not configured. Please configure in settings.',
      );
    }

    // Build template components
    const components = this.whatsappService.buildTemplateComponents({
      headerType: template.headerType || undefined,
      headerContent: template.headerContent || undefined,
      bodyText: template.bodyText,
      footerText: template.footerText || undefined,
      buttons: template.buttons,
      variables: template.variables,
    });

    // Submit to WhatsApp
    const result = await this.whatsappService.createTemplate({
      accessToken: client.whatsappBusinessApiToken,
      businessAccountId: client.whatsappBusinessAccountId,
      name: template.name,
      category: template.category.toLowerCase(),
      language: template.language,
      components,
    });

    if (result.success) {
      const updatedTemplate = await this.prisma.template.update({
        where: { id },
        data: {
          whatsappTemplateId: result.templateId,
          status: TemplateStatus.PENDING, // Will be updated by webhook
        },
      });

      // Notify via WebSocket
      this.websocketGateway.emitTemplateStatusUpdate(clientId, {
        templateId: id,
        status: TemplateStatus.PENDING,
      });

      return updatedTemplate;
    } else {
      throw new BadRequestException(
        `Failed to submit template: ${result.error}`,
      );
    }
  }

  async approveTemplate(id: string, whatsappTemplateId?: string) {
    const template = await this.prisma.template.update({
      where: { id },
      data: {
        status: TemplateStatus.APPROVED,
        verifiedAt: new Date(),
        whatsappTemplateId: whatsappTemplateId || undefined,
      },
    });

    // Notify via WebSocket
    this.websocketGateway.emitTemplateStatusUpdate(template.clientId, {
      templateId: id,
      status: TemplateStatus.APPROVED,
    });

    return template;
  }

  async rejectTemplate(id: string, reason: string) {
    const template = await this.prisma.template.update({
      where: { id },
      data: {
        status: TemplateStatus.REJECTED,
        rejectionReason: reason,
      },
    });

    // Notify via WebSocket
    this.websocketGateway.emitTemplateStatusUpdate(template.clientId, {
      templateId: id,
      status: TemplateStatus.REJECTED,
      rejectionReason: reason,
    });

    return template;
  }

  async checkTemplateStatus(id: string, clientId: string) {
    const template = await this.findOne(id, clientId);

    if (!template.whatsappTemplateId) {
      throw new BadRequestException('Template not submitted to WhatsApp yet');
    }

    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!client?.whatsappBusinessApiToken || !client?.whatsappBusinessAccountId) {
      throw new BadRequestException('WhatsApp API credentials not configured');
    }

    const result = await this.whatsappService.getTemplateStatus({
      accessToken: client.whatsappBusinessApiToken,
      businessAccountId: client.whatsappBusinessAccountId,
      templateName: template.name,
    });

    if (result.success && result.status) {
      // Update status if changed
      if (result.status === 'APPROVED' && template.status !== TemplateStatus.APPROVED) {
        await this.approveTemplate(id);
      } else if (result.status === 'REJECTED' && template.status !== TemplateStatus.REJECTED) {
        await this.rejectTemplate(id, 'Rejected by WhatsApp');
      }
    }

    return result;
  }
}
