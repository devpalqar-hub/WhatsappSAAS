import { PrismaService } from '../../database/prisma.service';
import { MessageGateway } from '../websocket/message.gateway';
export declare class WebhooksService {
    private readonly prisma;
    private readonly websocketGateway;
    private readonly logger;
    constructor(prisma: PrismaService, websocketGateway: MessageGateway);
    handleWhatsAppWebhook(payload: any): Promise<{
        success: boolean;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
    }>;
    private handleStatusUpdate;
    private handleIncomingMessage;
    private handleOptOut;
    private mapWhatsAppStatus;
    private updateCampaignCounters;
    private logWebhook;
    verifyWebhook(mode: string, token: string, challenge: string): string | null;
}
