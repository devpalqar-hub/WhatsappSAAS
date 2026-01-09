import { PrismaService } from '../../database/prisma.service';
export declare class AnalyticsService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getDashboard(clientId: string): Promise<{
        overview: {
            totalContacts: number;
            totalContactLists: number;
            totalTemplates: number;
            totalCampaigns: number;
            totalMessages: number;
        };
        active: {
            activeContacts: number;
            approvedTemplates: number;
            activeCampaigns: number;
        };
        messages: {
            pending: number;
            queued: number;
            sent: number;
            delivered: number;
            read: number;
            failed: number;
        };
    }>;
    getCampaignAnalytics(clientId: string, filters: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        summary: {
            totalCampaigns: number;
            completedCampaigns: number;
            activeCampaigns: number;
            totalRecipients: number;
            totalSent: number;
            totalDelivered: number;
            totalRead: number;
            totalFailed: number;
            deliveryRate: number;
            readRate: number;
            failureRate: number;
        };
        campaigns: {
            deliveryRate: number;
            readRate: number;
            failureRate: number;
            name: string;
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.CampaignStatus;
            completedAt: Date | null;
            totalRecipients: number;
            sentCount: number;
            deliveredCount: number;
            readCount: number;
            failedCount: number;
        }[];
    }>;
    getTemplateAnalytics(clientId: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.TemplateCategory;
        status: import(".prisma/client").$Enums.TemplateStatus;
        campaignsUsed: number;
        messagesSent: number;
        createdAt: Date;
    }[]>;
    getContactAnalytics(clientId: string): Promise<{
        summary: {
            totalContacts: number;
            activeContacts: number;
            optedOutContacts: number;
            blockedContacts: number;
            optOutRate: number;
        };
        lists: {
            id: string;
            name: string;
            contactsCount: number;
        }[];
    }>;
    getMessageTrends(clientId: string, filters: {
        startDate?: Date;
        endDate?: Date;
        groupBy?: 'day' | 'week' | 'month';
    }): Promise<{
        date: Date;
        messagesSent: number;
        messagesDelivered: number;
        messagesRead: number;
        messagesFailed: number;
        deliveryRate: number;
        readRate: number;
    }[]>;
    aggregateDailyAnalytics(): Promise<void>;
}
