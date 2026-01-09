import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Logger } from '@nestjs/common';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(clientId: string) {
    const [
      totalContacts,
      totalContactLists,
      totalTemplates,
      totalCampaigns,
      totalMessages,
      activeContacts,
      approvedTemplates,
      activeCampaigns,
      recentMessages,
    ] = await Promise.all([
      this.prisma.contact.count({ where: { clientId } }),
      this.prisma.contactList.count({ where: { clientId } }),
      this.prisma.template.count({ where: { clientId } }),
      this.prisma.campaign.count({ where: { clientId } }),
      this.prisma.message.count({ where: { clientId } }),
      this.prisma.contact.count({ where: { clientId, status: 'ACTIVE' } }),
      this.prisma.template.count({ where: { clientId, status: 'APPROVED' } }),
      this.prisma.campaign.count({ where: { clientId, status: 'IN_PROGRESS' } }),
      this.prisma.message.groupBy({
        by: ['status'],
        where: { clientId },
        _count: { status: true },
      }),
    ]);

    const messageStats = recentMessages.reduce((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {} as Record<string, number>);

    return {
      overview: {
        totalContacts,
        totalContactLists,
        totalTemplates,
        totalCampaigns,
        totalMessages,
      },
      active: {
        activeContacts,
        approvedTemplates,
        activeCampaigns,
      },
      messages: {
        pending: messageStats['PENDING'] || 0,
        queued: messageStats['QUEUED'] || 0,
        sent: messageStats['SENT'] || 0,
        delivered: messageStats['DELIVERED'] || 0,
        read: messageStats['READ'] || 0,
        failed: messageStats['FAILED'] || 0,
      },
    };
  }

  async getCampaignAnalytics(clientId: string, filters: {
    startDate?: Date;
    endDate?: Date;
  }) {
    const where: any = { clientId };

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const campaigns = await this.prisma.campaign.findMany({
      where,
      select: {
        id: true,
        name: true,
        status: true,
        totalRecipients: true,
        sentCount: true,
        deliveredCount: true,
        readCount: true,
        failedCount: true,
        createdAt: true,
        completedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalCampaigns = campaigns.length;
    const completedCampaigns = campaigns.filter(c => c.status === 'COMPLETED').length;
    const totalRecipients = campaigns.reduce((sum, c) => sum + c.totalRecipients, 0);
    const totalSent = campaigns.reduce((sum, c) => sum + c.sentCount, 0);
    const totalDelivered = campaigns.reduce((sum, c) => sum + c.deliveredCount, 0);
    const totalRead = campaigns.reduce((sum, c) => sum + c.readCount, 0);
    const totalFailed = campaigns.reduce((sum, c) => sum + c.failedCount, 0);

    return {
      summary: {
        totalCampaigns,
        completedCampaigns,
        activeCampaigns: totalCampaigns - completedCampaigns,
        totalRecipients,
        totalSent,
        totalDelivered,
        totalRead,
        totalFailed,
        deliveryRate: totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0,
        readRate: totalDelivered > 0 ? (totalRead / totalDelivered) * 100 : 0,
        failureRate: totalSent > 0 ? (totalFailed / totalSent) * 100 : 0,
      },
      campaigns: campaigns.map(c => ({
        ...c,
        deliveryRate: c.sentCount > 0 ? (c.deliveredCount / c.sentCount) * 100 : 0,
        readRate: c.deliveredCount > 0 ? (c.readCount / c.deliveredCount) * 100 : 0,
        failureRate: c.sentCount > 0 ? (c.failedCount / c.sentCount) * 100 : 0,
      })),
    };
  }

  async getTemplateAnalytics(clientId: string) {
    const templates = await this.prisma.template.findMany({
      where: { clientId },
      include: {
        _count: {
          select: { campaigns: true, messages: true },
        },
      },
    });

    return templates.map(template => ({
      id: template.id,
      name: template.name,
      category: template.category,
      status: template.status,
      campaignsUsed: template._count.campaigns,
      messagesSent: template._count.messages,
      createdAt: template.createdAt,
    }));
  }

  async getContactAnalytics(clientId: string) {
    const [
      totalContacts,
      activeContacts,
      optedOutContacts,
      blockedContacts,
      listStats,
    ] = await Promise.all([
      this.prisma.contact.count({ where: { clientId } }),
      this.prisma.contact.count({ where: { clientId, status: 'ACTIVE' } }),
      this.prisma.contact.count({ where: { clientId, status: 'OPTED_OUT' } }),
      this.prisma.contact.count({ where: { clientId, status: 'BLOCKED' } }),
      this.prisma.contactList.findMany({
        where: { clientId },
        include: {
          _count: { select: { contacts: true } },
        },
      }),
    ]);

    return {
      summary: {
        totalContacts,
        activeContacts,
        optedOutContacts,
        blockedContacts,
        optOutRate: totalContacts > 0 ? (optedOutContacts / totalContacts) * 100 : 0,
      },
      lists: listStats.map(list => ({
        id: list.id,
        name: list.name,
        contactsCount: list._count.contacts,
      })),
    };
  }

  async getMessageTrends(clientId: string, filters: {
    startDate?: Date;
    endDate?: Date;
    groupBy?: 'day' | 'week' | 'month';
  }) {
    const groupBy = filters.groupBy || 'day';
    
    const where: any = { clientId };

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    // Get daily analytics records
    const analytics = await this.prisma.analytics.findMany({
      where: {
        clientId,
        date: {
          gte: filters.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Default 30 days
          lte: filters.endDate || new Date(),
        },
      },
      orderBy: { date: 'asc' },
    });

    return analytics.map(record => ({
      date: record.date,
      messagesSent: record.messagesSent,
      messagesDelivered: record.messagesDelivered,
      messagesRead: record.messagesRead,
      messagesFailed: record.messagesFailed,
      deliveryRate: record.messagesSent > 0 ? (record.messagesDelivered / record.messagesSent) * 100 : 0,
      readRate: record.messagesDelivered > 0 ? (record.messagesRead / record.messagesDelivered) * 100 : 0,
    }));
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async aggregateDailyAnalytics() {
    this.logger.log('Starting daily analytics aggregation...');

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const today = new Date(yesterday);
    today.setDate(today.getDate() + 1);

    // Get all clients
    const clients = await this.prisma.client.findMany({
      select: { id: true },
    });

    for (const client of clients) {
      try {
        const [messages, campaigns, contacts] = await Promise.all([
          this.prisma.message.groupBy({
            by: ['status'],
            where: {
              clientId: client.id,
              createdAt: { gte: yesterday, lt: today },
            },
            _count: { status: true },
          }),
          this.prisma.campaign.count({
            where: {
              clientId: client.id,
              createdAt: { gte: yesterday, lt: today },
            },
          }),
          this.prisma.contact.count({
            where: {
              clientId: client.id,
              createdAt: { gte: yesterday, lt: today },
            },
          }),
        ]);

        const messageStats = messages.reduce((acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        }, {} as Record<string, number>);

        await this.prisma.analytics.upsert({
          where: {
            clientId_date: {
              clientId: client.id,
              date: yesterday,
            },
          },
          create: {
            clientId: client.id,
            date: yesterday,
            messagesSent: messageStats['SENT'] || 0,
            messagesDelivered: messageStats['DELIVERED'] || 0,
            messagesRead: messageStats['READ'] || 0,
            messagesFailed: messageStats['FAILED'] || 0,
            campaignsCreated: campaigns,
            contactsAdded: contacts,
          },
          update: {
            messagesSent: messageStats['SENT'] || 0,
            messagesDelivered: messageStats['DELIVERED'] || 0,
            messagesRead: messageStats['READ'] || 0,
            messagesFailed: messageStats['FAILED'] || 0,
            campaignsCreated: campaigns,
            contactsAdded: contacts,
          },
        });

        this.logger.log(`Analytics aggregated for client ${client.id}`);
      } catch (error) {
        this.logger.error(`Failed to aggregate analytics for client ${client.id}`, error.stack);
      }
    }

    this.logger.log('Daily analytics aggregation completed');
  }
}
