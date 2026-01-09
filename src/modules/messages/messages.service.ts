import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MessageGateway } from '../websocket/message.gateway';
import { MessageStatus } from '../../common/enums';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsappService,
    private readonly websocketGateway: MessageGateway,
  ) {}

  async findAll(clientId: string, filters: {
    page?: number;
    limit?: number;
    campaignId?: string;
    status?: MessageStatus;
    phoneNumber?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = { clientId };

    if (filters.campaignId) {
      where.campaignId = filters.campaignId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.phoneNumber) {
      where.phoneNumber = { contains: filters.phoneNumber };
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: {
          campaign: { select: { name: true } },
          contact: { select: { name: true, phoneNumber: true } },
          template: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.message.count({ where }),
    ]);

    return {
      data: messages,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, clientId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        campaign: true,
        contact: true,
        template: true,
      },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.clientId !== clientId) {
      throw new ForbiddenException('Access denied');
    }

    return message;
  }

  async getStatistics(clientId: string, filters: {
    campaignId?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const where: any = { clientId };

    if (filters.campaignId) {
      where.campaignId = filters.campaignId;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const [total, statusStats] = await Promise.all([
      this.prisma.message.count({ where }),
      this.prisma.message.groupBy({
        by: ['status'],
        where,
        _count: { status: true },
      }),
    ]);

    const statusCounts = statusStats.reduce((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      pending: statusCounts[MessageStatus.PENDING] || 0,
      queued: statusCounts[MessageStatus.QUEUED] || 0,
      sent: statusCounts[MessageStatus.SENT] || 0,
      delivered: statusCounts[MessageStatus.DELIVERED] || 0,
      read: statusCounts[MessageStatus.READ] || 0,
      failed: statusCounts[MessageStatus.FAILED] || 0,
    };
  }

  async getFailedMessages(clientId: string, filters: {
    page?: number;
    limit?: number;
    campaignId?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {
      clientId,
      status: MessageStatus.FAILED,
    };

    if (filters.campaignId) {
      where.campaignId = filters.campaignId;
    }

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: {
          campaign: { select: { name: true } },
          contact: { select: { name: true, phoneNumber: true } },
        },
        orderBy: { failedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.message.count({ where }),
    ]);

    return {
      data: messages,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async retryMessage(id: string, clientId: string) {
    const message = await this.findOne(id, clientId);

    if (message.status !== MessageStatus.FAILED) {
      throw new BadRequestException('Only failed messages can be retried');
    }

    // Get client WhatsApp credentials
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!client?.whatsappBusinessApiToken || !client?.whatsappPhoneNumberId) {
      throw new BadRequestException('WhatsApp credentials not configured');
    }

    // Get template
    const template = await this.prisma.template.findUnique({
      where: { id: message.templateId },
    });

    if (!template) {
      throw new BadRequestException('Template not found');
    }

    // Build template parameters
    const templateParams = this.buildTemplateParams(template, message.messageContent);

    // Send via WhatsApp
    const result = await this.whatsappService.sendTemplateMessage({
      accessToken: client.whatsappBusinessApiToken,
      phoneNumberId: client.whatsappPhoneNumberId,
      to: message.phoneNumber,
      templateName: template.name,
      languageCode: template.language,
      components: templateParams,
    });

    if (result.success) {
      const updatedMessage = await this.prisma.message.update({
        where: { id },
        data: {
          status: MessageStatus.SENT,
          whatsappMessageId: result.messageId,
          sentAt: new Date(),
          errorCode: null,
          errorMessage: null,
        },
      });

      this.websocketGateway.emitMessageStatus(clientId, {
        messageId: id,
        campaignId: message.campaignId,
        status: MessageStatus.SENT,
        whatsappMessageId: result.messageId,
      });

      return updatedMessage;
    } else {
      throw new BadRequestException(`Retry failed: ${result.error}`);
    }
  }

  async retryFailedMessages(clientId: string, campaignId: string) {
    const failedMessages = await this.prisma.message.findMany({
      where: {
        clientId,
        campaignId,
        status: MessageStatus.FAILED,
      },
      take: 100, // Limit to 100 retries at a time
    });

    const results = {
      total: failedMessages.length,
      retried: 0,
      failed: 0,
    };

    for (const message of failedMessages) {
      try {
        await this.retryMessage(message.id, clientId);
        results.retried++;
      } catch (error) {
        results.failed++;
      }
    }

    return results;
  }

  private buildTemplateParams(template: any, messageContent: any): any[] {
    // Parse messageContent if it's a string
    let variables = messageContent;
    if (typeof messageContent === 'string') {
      try {
        variables = JSON.parse(messageContent);
      } catch {
        variables = {};
      }
    }

    const components: any[] = [];

    // Header component
    if (template.headerType && template.headerContent) {
      components.push({
        type: 'header',
        parameters: [
          template.headerType === 'TEXT'
            ? { type: 'text', text: template.headerContent }
            : { type: template.headerType.toLowerCase(), [template.headerType.toLowerCase()]: { link: template.mediaUrl } },
        ],
      });
    }

    // Body component with variables
    if (template.bodyText && variables) {
      const bodyParams = Object.keys(variables).map(key => ({
        type: 'text',
        text: String(variables[key]),
      }));

      if (bodyParams.length > 0) {
        components.push({
          type: 'body',
          parameters: bodyParams,
        });
      }
    }

    return components;
  }

  async delete(id: string, clientId: string) {
    const message = await this.findOne(id, clientId);

    // Can only delete failed or pending messages
    if (message.status !== MessageStatus.FAILED && message.status !== MessageStatus.PENDING) {
      throw new BadRequestException('Only failed or pending messages can be deleted');
    }

    return this.prisma.message.delete({
      where: { id },
    });
  }
}
