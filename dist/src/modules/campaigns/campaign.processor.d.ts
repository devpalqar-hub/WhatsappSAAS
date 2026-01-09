import { Job } from 'bull';
import { PrismaService } from '../../database/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MessageGateway } from '../websocket/message.gateway';
export declare class CampaignProcessor {
    private readonly prisma;
    private readonly whatsappService;
    private readonly websocketGateway;
    private readonly logger;
    constructor(prisma: PrismaService, whatsappService: WhatsappService, websocketGateway: MessageGateway);
    handleSendMessage(job: Job): Promise<void>;
    private updateCampaignCounters;
    private buildTemplateParams;
}
