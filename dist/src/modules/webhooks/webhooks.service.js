"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WebhooksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhooksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const message_gateway_1 = require("../websocket/message.gateway");
const enums_1 = require("../../common/enums");
let WebhooksService = WebhooksService_1 = class WebhooksService {
    prisma;
    websocketGateway;
    logger = new common_1.Logger(WebhooksService_1.name);
    constructor(prisma, websocketGateway) {
        this.prisma = prisma;
        this.websocketGateway = websocketGateway;
    }
    async handleWhatsAppWebhook(payload) {
        this.logger.log('Received WhatsApp webhook', JSON.stringify(payload));
        try {
            const entry = payload.entry?.[0];
            const changes = entry?.changes?.[0];
            const value = changes?.value;
            if (!value) {
                this.logger.warn('Invalid webhook payload structure');
                return { success: false, error: 'Invalid payload' };
            }
            if (value.statuses && value.statuses.length > 0) {
                await this.handleStatusUpdate(value.statuses);
            }
            if (value.messages && value.messages.length > 0) {
                await this.handleIncomingMessage(value.messages);
            }
            await this.logWebhook(payload);
            return { success: true };
        }
        catch (error) {
            this.logger.error('Error processing webhook', error.stack);
            await this.logWebhook(payload, error.message);
            return { success: false, error: error.message };
        }
    }
    async handleStatusUpdate(statuses) {
        for (const status of statuses) {
            const { id: whatsappMessageId, status: whatsappStatus, timestamp } = status;
            const message = await this.prisma.message.findUnique({
                where: { whatsappMessageId },
                include: { campaign: true },
            });
            if (!message) {
                this.logger.warn(`Message not found for WhatsApp ID: ${whatsappMessageId}`);
                continue;
            }
            const newStatus = this.mapWhatsAppStatus(whatsappStatus);
            if (!newStatus) {
                this.logger.warn(`Unknown WhatsApp status: ${whatsappStatus}`);
                continue;
            }
            const updateData = { status: newStatus };
            if (newStatus === enums_1.MessageStatus.SENT) {
                updateData.sentAt = new Date(parseInt(timestamp) * 1000);
            }
            else if (newStatus === enums_1.MessageStatus.DELIVERED) {
                updateData.deliveredAt = new Date(parseInt(timestamp) * 1000);
            }
            else if (newStatus === enums_1.MessageStatus.READ) {
                updateData.readAt = new Date(parseInt(timestamp) * 1000);
            }
            else if (newStatus === enums_1.MessageStatus.FAILED) {
                updateData.failedAt = new Date(parseInt(timestamp) * 1000);
                updateData.errorMessage = status.errors?.[0]?.message || 'Unknown error';
                updateData.errorCode = status.errors?.[0]?.code?.toString();
            }
            await this.prisma.message.update({
                where: { id: message.id },
                data: updateData,
            });
            await this.updateCampaignCounters(message.campaignId, newStatus);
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
    async handleIncomingMessage(messages) {
        for (const message of messages) {
            this.logger.log('Incoming message received', JSON.stringify(message));
            const text = message.text?.body?.toLowerCase();
            if (text && (text.includes('stop') || text.includes('unsubscribe'))) {
                await this.handleOptOut(message.from);
            }
        }
    }
    async handleOptOut(phoneNumber) {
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
    mapWhatsAppStatus(whatsappStatus) {
        const statusMap = {
            'sent': enums_1.MessageStatus.SENT,
            'delivered': enums_1.MessageStatus.DELIVERED,
            'read': enums_1.MessageStatus.READ,
            'failed': enums_1.MessageStatus.FAILED,
        };
        return statusMap[whatsappStatus.toLowerCase()] || null;
    }
    async updateCampaignCounters(campaignId, newStatus) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
        });
        if (!campaign)
            return;
        const stats = await this.prisma.message.groupBy({
            by: ['status'],
            where: { campaignId },
            _count: { status: true },
        });
        const sentCount = stats.find(s => s.status === enums_1.MessageStatus.SENT)?._count.status || 0;
        const deliveredCount = stats.find(s => s.status === enums_1.MessageStatus.DELIVERED)?._count.status || 0;
        const readCount = stats.find(s => s.status === enums_1.MessageStatus.READ)?._count.status || 0;
        const failedCount = stats.find(s => s.status === enums_1.MessageStatus.FAILED)?._count.status || 0;
        await this.prisma.campaign.update({
            where: { id: campaignId },
            data: {
                sentCount,
                deliveredCount,
                readCount,
                failedCount,
            },
        });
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
    async logWebhook(payload, error) {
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
    verifyWebhook(mode, token, challenge) {
        const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'your-verify-token';
        if (mode === 'subscribe' && token === verifyToken) {
            this.logger.log('Webhook verified successfully');
            return challenge;
        }
        this.logger.warn('Webhook verification failed');
        return null;
    }
};
exports.WebhooksService = WebhooksService;
exports.WebhooksService = WebhooksService = WebhooksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        message_gateway_1.MessageGateway])
], WebhooksService);
//# sourceMappingURL=webhooks.service.js.map