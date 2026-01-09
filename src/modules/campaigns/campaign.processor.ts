import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MessageGateway } from '../websocket/message.gateway';
import { MessageStatus, CampaignStatus } from '../../common/enums';

@Processor('campaign-messages')
export class CampaignProcessor {
  private readonly logger = new Logger(CampaignProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsappService,
    private readonly websocketGateway: MessageGateway,
  ) {}

  @Process('send-message')
  async handleSendMessage(job: Job) {
    const {
      campaignId,
      clientId,
      contactId,
      phoneNumber,
      templateId,
      variables,
    } = job.data;

    this.logger.log(`Processing message for campaign ${campaignId}, contact ${contactId}`);

    try {
      // Get client WhatsApp credentials
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });

      if (!client?.whatsappBusinessApiToken || !client?.whatsappPhoneNumberId) {
        throw new Error('WhatsApp credentials not configured');
      }

      // Get template details
      const template = await this.prisma.template.findUnique({
        where: { id: templateId },
      });

      if (!template) {
        throw new Error('Template not found');
      }

      // Create message record
      const message = await this.prisma.message.create({
        data: {
          clientId,
          campaignId,
          contactId,
          templateId,
          phoneNumber,
          status: MessageStatus.PENDING,
          messageContent: JSON.stringify(variables),
        },
      });

      // Build template parameters
      const templateParams = this.buildTemplateParams(template, variables);

      // Send via WhatsApp
      const result = await this.whatsappService.sendTemplateMessage({
        accessToken: client.whatsappBusinessApiToken,
        phoneNumberId: client.whatsappPhoneNumberId,
        to: phoneNumber,
        templateName: template.name,
        languageCode: template.language,
        components: templateParams,
      });

      if (result.success) {
        // Update message status
        await this.prisma.message.update({
          where: { id: message.id },
          data: {
            status: MessageStatus.SENT,
            whatsappMessageId: result.messageId,
            sentAt: new Date(),
          },
        });

        // Update campaign counters
        await this.updateCampaignCounters(campaignId);

        // Notify via WebSocket
        this.websocketGateway.emitMessageStatus(clientId, {
          messageId: message.id,
          campaignId,
          status: MessageStatus.SENT,
          whatsappMessageId: result.messageId,
        });

        this.logger.log(`Message sent successfully: ${result.messageId}`);
      } else {
        // Mark as failed
        await this.prisma.message.update({
          where: { id: message.id },
          data: {
            status: MessageStatus.FAILED,
            errorMessage: result.error,
          },
        });

        // Update campaign counters
        await this.updateCampaignCounters(campaignId);

        // Notify via WebSocket
        this.websocketGateway.emitMessageStatus(clientId, {
          messageId: message.id,
          campaignId,
          status: MessageStatus.FAILED,
          error: result.error,
        });

        this.logger.error(`Message failed: ${result.error}`);
      }
    } catch (error) {
      this.logger.error(`Error processing message: ${error.message}`, error.stack);

      // Update message if exists
      const existingMessage = await this.prisma.message.findFirst({
        where: { campaignId, contactId },
      });

      if (existingMessage) {
        await this.prisma.message.update({
          where: { id: existingMessage.id },
          data: {
            status: MessageStatus.FAILED,
            errorMessage: error.message,
          },
        });

        await this.updateCampaignCounters(campaignId);

        this.websocketGateway.emitMessageStatus(clientId, {
          messageId: existingMessage.id,
          campaignId,
          status: MessageStatus.FAILED,
          error: error.message,
        });
      }

      throw error; // Re-throw for Bull retry logic
    }
  }

  private async updateCampaignCounters(campaignId: string) {
    const stats = await this.prisma.message.groupBy({
      by: ['status'],
      where: { campaignId },
      _count: { status: true },
    });

    const sentCount = stats.find(s => s.status === MessageStatus.SENT)?._count.status || 0;
    const deliveredCount = stats.find(s => s.status === MessageStatus.DELIVERED)?._count.status || 0;
    const failedCount = stats.find(s => s.status === MessageStatus.FAILED)?._count.status || 0;

    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) return;

    const totalProcessed = sentCount + deliveredCount + failedCount;

    // Check if campaign is complete
    if (totalProcessed >= campaign.totalRecipients) {
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: {
          status: CampaignStatus.COMPLETED,
          completedAt: new Date(),
          sentCount,
          deliveredCount,
          failedCount,
        },
      });

      this.websocketGateway.emitCampaignUpdate(campaign.clientId, {
        campaignId,
        status: CampaignStatus.COMPLETED,
        sentCount,
        deliveredCount,
        failedCount,
      });
    } else {
      // Update progress
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: {
          sentCount,
          deliveredCount,
          failedCount,
        },
      });

      this.websocketGateway.emitCampaignUpdate(campaign.clientId, {
        campaignId,
        status: campaign.status,
        totalRecipients: campaign.totalRecipients,
        processed: totalProcessed,
        sent: sentCount,
        delivered: deliveredCount,
        failed: failedCount,
      });
    }
  }

  private buildTemplateParams(template: any, variables: any): any[] {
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

      components.push({
        type: 'body',
        parameters: bodyParams,
      });
    }

    // Button component (if any)
    if (template.hasButtons && template.buttons) {
      // Handle button parameters if needed
    }

    return components;
  }
}
