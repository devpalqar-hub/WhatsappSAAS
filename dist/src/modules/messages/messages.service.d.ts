import { PrismaService } from '../../database/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MessageGateway } from '../websocket/message.gateway';
import { MessageStatus } from '../../common/enums';
export declare class MessagesService {
    private readonly prisma;
    private readonly whatsappService;
    private readonly websocketGateway;
    constructor(prisma: PrismaService, whatsappService: WhatsappService, websocketGateway: MessageGateway);
    findAll(clientId: string, filters: {
        page?: number;
        limit?: number;
        campaignId?: string;
        status?: MessageStatus;
        phoneNumber?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        data: ({
            contact: {
                name: string | null;
                phoneNumber: string;
            };
            template: {
                name: string;
            };
            campaign: {
                name: string;
            };
        } & {
            id: string;
            clientId: string;
            phoneNumber: string;
            createdAt: Date;
            updatedAt: Date;
            templateId: string;
            status: import(".prisma/client").$Enums.MessageStatus;
            campaignId: string;
            contactId: string;
            messageContent: string;
            whatsappMessageId: string | null;
            queuedAt: Date;
            sentAt: Date | null;
            deliveredAt: Date | null;
            readAt: Date | null;
            failedAt: Date | null;
            errorCode: string | null;
            errorMessage: string | null;
            retryCount: number;
            maxRetries: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, clientId: string): Promise<{
        contact: {
            name: string | null;
            id: string;
            email: string | null;
            clientId: string;
            phoneNumber: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.ContactStatus;
            contactListId: string;
            countryCode: string;
            customField1: string | null;
            customField2: string | null;
            customField3: string | null;
            customField4: string | null;
            customField5: string | null;
            optInDate: Date | null;
            optOutDate: Date | null;
        };
        template: {
            name: string;
            id: string;
            clientId: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.TemplateStatus;
            category: import(".prisma/client").$Enums.TemplateCategory;
            language: string;
            headerType: string | null;
            headerContent: string | null;
            bodyText: string;
            footerText: string | null;
            variables: import("@prisma/client/runtime/library").JsonValue | null;
            hasButtons: boolean;
            buttons: import("@prisma/client/runtime/library").JsonValue | null;
            mediaUrl: string | null;
            mediaType: string | null;
            whatsappTemplateId: string | null;
            rejectionReason: string | null;
            verifiedAt: Date | null;
        };
        campaign: {
            name: string;
            id: string;
            clientId: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            templateId: string;
            status: import(".prisma/client").$Enums.CampaignStatus;
            contactListId: string;
            scheduledAt: Date | null;
            startedAt: Date | null;
            completedAt: Date | null;
            totalRecipients: number;
            sentCount: number;
            deliveredCount: number;
            readCount: number;
            failedCount: number;
            variableMapping: import("@prisma/client/runtime/library").JsonValue | null;
            createdById: string;
        };
    } & {
        id: string;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        templateId: string;
        status: import(".prisma/client").$Enums.MessageStatus;
        campaignId: string;
        contactId: string;
        messageContent: string;
        whatsappMessageId: string | null;
        queuedAt: Date;
        sentAt: Date | null;
        deliveredAt: Date | null;
        readAt: Date | null;
        failedAt: Date | null;
        errorCode: string | null;
        errorMessage: string | null;
        retryCount: number;
        maxRetries: number;
    }>;
    getStatistics(clientId: string, filters: {
        campaignId?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        total: number;
        pending: number;
        queued: number;
        sent: number;
        delivered: number;
        read: number;
        failed: number;
    }>;
    getFailedMessages(clientId: string, filters: {
        page?: number;
        limit?: number;
        campaignId?: string;
    }): Promise<{
        data: ({
            contact: {
                name: string | null;
                phoneNumber: string;
            };
            campaign: {
                name: string;
            };
        } & {
            id: string;
            clientId: string;
            phoneNumber: string;
            createdAt: Date;
            updatedAt: Date;
            templateId: string;
            status: import(".prisma/client").$Enums.MessageStatus;
            campaignId: string;
            contactId: string;
            messageContent: string;
            whatsappMessageId: string | null;
            queuedAt: Date;
            sentAt: Date | null;
            deliveredAt: Date | null;
            readAt: Date | null;
            failedAt: Date | null;
            errorCode: string | null;
            errorMessage: string | null;
            retryCount: number;
            maxRetries: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    retryMessage(id: string, clientId: string): Promise<{
        id: string;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        templateId: string;
        status: import(".prisma/client").$Enums.MessageStatus;
        campaignId: string;
        contactId: string;
        messageContent: string;
        whatsappMessageId: string | null;
        queuedAt: Date;
        sentAt: Date | null;
        deliveredAt: Date | null;
        readAt: Date | null;
        failedAt: Date | null;
        errorCode: string | null;
        errorMessage: string | null;
        retryCount: number;
        maxRetries: number;
    }>;
    retryFailedMessages(clientId: string, campaignId: string): Promise<{
        total: number;
        retried: number;
        failed: number;
    }>;
    private buildTemplateParams;
    delete(id: string, clientId: string): Promise<{
        id: string;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        templateId: string;
        status: import(".prisma/client").$Enums.MessageStatus;
        campaignId: string;
        contactId: string;
        messageContent: string;
        whatsappMessageId: string | null;
        queuedAt: Date;
        sentAt: Date | null;
        deliveredAt: Date | null;
        readAt: Date | null;
        failedAt: Date | null;
        errorCode: string | null;
        errorMessage: string | null;
        retryCount: number;
        maxRetries: number;
    }>;
}
