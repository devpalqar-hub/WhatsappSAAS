import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../database/prisma.service';
import { MessageGateway } from '../websocket/message.gateway';
import { CampaignStatus } from '../../common/enums';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('campaign-messages') private campaignQueue: Queue,
    private readonly websocketGateway: MessageGateway,
  ) {}

  async create(clientId: string, dto: {
    name: string;
    templateId: string;
    contactListId: string;
    scheduledAt?: Date;
    variables?: any;
  }) {
    // Verify template exists and is approved
    const template = await this.prisma.template.findUnique({
      where: { id: dto.templateId },
    });

    if (!template) {
      throw new BadRequestException('Template not found');
    }

    if (template.clientId !== clientId) {
      throw new ForbiddenException('Access denied to template');
    }

    if (template.status !== 'APPROVED') {
      throw new BadRequestException('Template must be approved before creating campaign');
    }

    // Verify contact list exists
    const contactList = await this.prisma.contactList.findUnique({
      where: {
        id: dto.contactListId,
      },
    });

    if (!contactList || contactList.clientId !== clientId) {
      throw new BadRequestException('Contact list not found');
    }

    // Count total contacts
    const totalContacts = await this.prisma.contact.count({
      where: {
        contactListId: dto.contactListId,
        clientId,
        status: 'ACTIVE',
      },
    });

    if (totalContacts === 0) {
      throw new BadRequestException('No contacts found in selected lists');
    }

    // Check plan limits
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
      include: { plan: true },
    });

    if (!client) {
      throw new BadRequestException('Client not found');
    }

    // Check if campaign is scheduled or immediate
    const isScheduled = dto.scheduledAt && new Date(dto.scheduledAt) > new Date();

    return this.prisma.campaign.create({
      data: {
        clientId,
        name: dto.name,
        templateId: dto.templateId,
        contactListId: dto.contactListId,
        createdById: clientId, // Should be userId in real scenario
        scheduledAt: dto.scheduledAt || null,
        variableMapping: dto.variables,
        totalRecipients: totalContacts,
        status: isScheduled ? CampaignStatus.SCHEDULED : CampaignStatus.PENDING,
      },
      include: {
        template: true,
      },
    });
  }

  async findAll(clientId: string, filters: {
    page?: number;
    limit?: number;
    status?: CampaignStatus;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { clientId };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.name = { contains: filters.search };
    }

    const [campaigns, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        include: {
          template: { select: { name: true, category: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return {
      data: campaigns,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, clientId: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        template: true,
      },
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (campaign.clientId !== clientId) {
      throw new ForbiddenException('Access denied');
    }

    return campaign;
  }

  async update(id: string, clientId: string, dto: any) {
    const campaign = await this.findOne(id, clientId);

    if (campaign.status === CampaignStatus.COMPLETED || campaign.status === CampaignStatus.IN_PROGRESS) {
      throw new BadRequestException('Cannot update campaign in progress or completed');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string, clientId: string) {
    const campaign = await this.findOne(id, clientId);

    if (campaign.status === CampaignStatus.IN_PROGRESS) {
      throw new BadRequestException('Cannot delete campaign in progress');
    }

    // Delete associated messages
    await this.prisma.message.deleteMany({
      where: { campaignId: id },
    });

    return this.prisma.campaign.delete({
      where: { id },
    });
  }

  async startCampaign(id: string, clientId: string) {
    const campaign = await this.findOne(id, clientId);

    if (campaign.status !== CampaignStatus.PENDING && campaign.status !== CampaignStatus.SCHEDULED) {
      throw new BadRequestException('Campaign cannot be started');
    }

    // Fetch all contacts from selected list
    const contacts = await this.prisma.contact.findMany({
      where: {
        contactListId: campaign.contactListId,
        clientId,
        status: 'ACTIVE',
      },
    });

    if (contacts.length === 0) {
      throw new BadRequestException('No contacts available');
    }

    // Update campaign status
    await this.prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.IN_PROGRESS,
        startedAt: new Date(),
        totalRecipients: contacts.length,
      },
    });

    // Queue messages for each contact
    for (const contact of contacts) {
      await this.campaignQueue.add('send-message', {
        campaignId: id,
        clientId,
        contactId: contact.id,
        phoneNumber: contact.phoneNumber,
        templateId: campaign.templateId,
        variables: this.mergeVariables(campaign.variableMapping, {
          customField1: contact.customField1,
          customField2: contact.customField2,
          customField3: contact.customField3,
          customField4: contact.customField4,
          customField5: contact.customField5,
        }),
      });
    }

    // Notify via WebSocket
    this.websocketGateway.emitCampaignUpdate(clientId, {
      campaignId: id,
      status: CampaignStatus.IN_PROGRESS,
      totalRecipients: contacts.length,
    });

    return { message: 'Campaign started successfully', totalQueued: contacts.length };
  }

  async pauseCampaign(id: string, clientId: string) {
    const campaign = await this.findOne(id, clientId);

    if (campaign.status !== CampaignStatus.IN_PROGRESS) {
      throw new BadRequestException('Only in-progress campaigns can be paused');
    }

    // Pause queue processing for this campaign
    const jobs = await this.campaignQueue.getJobs(['waiting', 'active']);
    for (const job of jobs) {
      if (job.data.campaignId === id) {
        await job.remove();
      }
    }

    const updatedCampaign = await this.prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.PAUSED },
    });

    this.websocketGateway.emitCampaignUpdate(clientId, {
      campaignId: id,
      status: CampaignStatus.PAUSED,
    });

    return updatedCampaign;
  }

  async resumeCampaign(id: string, clientId: string) {
    const campaign = await this.findOne(id, clientId);

    if (campaign.status !== CampaignStatus.PAUSED) {
      throw new BadRequestException('Only paused campaigns can be resumed');
    }

    // Get pending contacts
    const sentContacts = await this.prisma.message.findMany({
      where: { campaignId: id },
      select: { contactId: true },
    });

    const sentContactIds = sentContacts.map(m => m.contactId);

    const pendingContacts = await this.prisma.contact.findMany({
      where: {
        contactListId: campaign.contactListId,
        clientId,
        status: 'ACTIVE',
        id: { notIn: sentContactIds },
      },
    });

    // Re-queue pending messages
    for (const contact of pendingContacts) {
      await this.campaignQueue.add('send-message', {
        campaignId: id,
        clientId,
        contactId: contact.id,
        phoneNumber: contact.phoneNumber,
        templateId: campaign.templateId,
        variables: this.mergeVariables(campaign.variableMapping, {
          customField1: contact.customField1,
          customField2: contact.customField2,
          customField3: contact.customField3,
          customField4: contact.customField4,
          customField5: contact.customField5,
        }),
      });
    }

    const updatedCampaign = await this.prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.IN_PROGRESS },
    });

    this.websocketGateway.emitCampaignUpdate(clientId, {
      campaignId: id,
      status: CampaignStatus.IN_PROGRESS,
    });

    return updatedCampaign;
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async processScheduledCampaigns() {
    const now = new Date();

    const scheduledCampaigns = await this.prisma.campaign.findMany({
      where: {
        status: CampaignStatus.SCHEDULED,
        scheduledAt: { lte: now },
      },
    });

    for (const campaign of scheduledCampaigns) {
      await this.startCampaign(campaign.id, campaign.clientId);
    }
  }

  private mergeVariables(campaignVariables: any, contactFields: any): any {
    return {
      ...campaignVariables,
      ...contactFields,
    };
  }

  async getStats(id: string, clientId: string) {
    const campaign = await this.findOne(id, clientId);

    const stats = await this.prisma.message.groupBy({
      by: ['status'],
      where: { campaignId: id },
      _count: { status: true },
    });

    const statusCounts = stats.reduce((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {} as Record<string, number>);

    return {
      campaignId: id,
      status: campaign.status,
      totalRecipients: campaign.totalRecipients,
      sent: statusCounts['SENT'] || 0,
      delivered: statusCounts['DELIVERED'] || 0,
      read: statusCounts['READ'] || 0,
      failed: statusCounts['FAILED'] || 0,
      pending: statusCounts['PENDING'] || 0,
    };
  }
}
