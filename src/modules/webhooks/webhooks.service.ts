import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { MessageGateway } from '../websocket/message.gateway';
import { MessageStatus } from '../../common/enums';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly websocketGateway: MessageGateway,
  ) {}

  async handleWhatsAppWebhook(payload: any) {
    this.logger.log('Received WhatsApp webhook', JSON.stringify(payload));

    try {
      // WhatsApp webhook structure varies, handle different event types
      const entry = payload.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;

      if (!value) {
        this.logger.warn('Invalid webhook payload structure');
        return { success: false, error: 'Invalid payload' };
      }

      // Handle message status updates
      if (value.statuses && value.statuses.length > 0) {
        await this.handleStatusUpdate(value.statuses);
      }

      // Handle incoming messages (for future use)
      if (value.messages && value.messages.length > 0) {
        await this.handleIncomingMessage(value.messages);
      }

      // Log webhook
      await this.logWebhook(payload);

      return { success: true };
    } catch (error) {
      this.logger.error('Error processing webhook', error.stack);
      await this.logWebhook(payload, error.message);
      return { success: false, error: error.message };
    }
  }

  private async handleStatusUpdate(statuses: any[]) {
    for (const status of statuses) {
      const { id: whatsappMessageId, status: whatsappStatus, timestamp } = status;

      // Find message by WhatsApp ID
      const message = await this.prisma.message.findUnique({
        where: { whatsappMessageId },
        include: { campaign: true },
      });

      if (!message) {
        this.logger.warn(`Message not found for WhatsApp ID: ${whatsappMessageId}`);
        continue;
      }

      // Map WhatsApp status to our status
      const newStatus = this.mapWhatsAppStatus(whatsappStatus);
      if (!newStatus) {
        this.logger.warn(`Unknown WhatsApp status: ${whatsappStatus}`);
        continue;
      }

      // Update message status
      const updateData: any = { status: newStatus };

      if (newStatus === MessageStatus.SENT) {
        updateData.sentAt = new Date(parseInt(timestamp) * 1000);
      } else if (newStatus === MessageStatus.DELIVERED) {
        updateData.deliveredAt = new Date(parseInt(timestamp) * 1000);
      } else if (newStatus === MessageStatus.READ) {
        updateData.readAt = new Date(parseInt(timestamp) * 1000);
      } else if (newStatus === MessageStatus.FAILED) {
        updateData.failedAt = new Date(parseInt(timestamp) * 1000);
        updateData.errorMessage = status.errors?.[0]?.message || 'Unknown error';
        updateData.errorCode = status.errors?.[0]?.code?.toString();
      }

      await this.prisma.message.update({
        where: { id: message.id },
        data: updateData,
      });

      // Update campaign counters
      await this.updateCampaignCounters(message.campaignId, newStatus);

      // Emit WebSocket event
      this.websocketGateway.emitMessageStatus(message.clientId, {
        messageId: message.id,
        campaignId: message.campaignId,
        status: newStatus,
        whatsappMessageId,
        timestamp: new Date(parseInt(timestamp) * 1000),
      });

      this.logger.log(`Updated message ${message.id} to status ${newStatus}`);
    }
  }

  private async handleIncomingMessage(messages: any[]) {
    // Log incoming messages for future processing (replies, opt-outs, etc.)
    for (const message of messages) {
      this.logger.log('Incoming message received', JSON.stringify(message));
      
      // Future: Handle opt-out keywords, user replies, etc.
      const text = message.text?.body?.toLowerCase();
      
      if (text && (text.includes('stop') || text.includes('unsubscribe'))) {
        await this.handleOptOut(message.from);
      }
    }
  }

  private async handleOptOut(phoneNumber: string) {
    // Auto opt-out contact if they send STOP/UNSUBSCRIBE
    const contacts = await this.prisma.contact.findMany({
      where: { phoneNumber },
    });

    for (const contact of contacts) {
      await this.prisma.contact.update({
        where: { id: contact.id },
        data: {
          status: 'OPTED_OUT',
          optOutDate: new Date(),
        },
      });

      this.logger.log(`Auto opted-out contact ${contact.id} (${phoneNumber})`);
    }
  }

  private mapWhatsAppStatus(whatsappStatus: string): MessageStatus | null {
    const statusMap: Record<string, MessageStatus> = {
      'sent': MessageStatus.SENT,
      'delivered': MessageStatus.DELIVERED,
      'read': MessageStatus.READ,
      'failed': MessageStatus.FAILED,
    };

    return statusMap[whatsappStatus.toLowerCase()] || null;
  }

  private async updateCampaignCounters(campaignId: string, newStatus: MessageStatus) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) return;

    const stats = await this.prisma.message.groupBy({
      by: ['status'],
      where: { campaignId },
      _count: { status: true },
    });

    const sentCount = stats.find(s => s.status === MessageStatus.SENT)?._count.status || 0;
    const deliveredCount = stats.find(s => s.status === MessageStatus.DELIVERED)?._count.status || 0;
    const readCount = stats.find(s => s.status === MessageStatus.READ)?._count.status || 0;
    const failedCount = stats.find(s => s.status === MessageStatus.FAILED)?._count.status || 0;

    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        sentCount,
        deliveredCount,
        readCount,
        failedCount,
      },
    });

    // Emit campaign progress update
    this.websocketGateway.emitCampaignUpdate(campaign.clientId, {
      campaignId,
      status: campaign.status,
      progress: {
        total: campaign.totalRecipients,
        sent: sentCount,
        delivered: deliveredCount,
        read: readCount,
        failed: failedCount,
      },
    });
  }

  private async logWebhook(payload: any, error?: string) {
    await this.prisma.webhookLog.create({
      data: {
        eventType: 'message_status',
        payload: payload,
        isProcessed: true,
        processedAt: new Date(),
        errorMessage: error || null,
      },
    });
  }

  // Webhook verification for WhatsApp
  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'your-verify-token';

    if (mode === 'subscribe' && token === verifyToken) {
      this.logger.log('Webhook verified successfully');
      return challenge;
    }

    this.logger.warn('Webhook verification failed');
    return null;
  }
}
