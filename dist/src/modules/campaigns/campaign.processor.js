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
var CampaignProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignProcessor = void 0;
const bull_1 = require("@nestjs/bull");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
const message_gateway_1 = require("../websocket/message.gateway");
const enums_1 = require("../../common/enums");
let CampaignProcessor = CampaignProcessor_1 = class CampaignProcessor {
    prisma;
    whatsappService;
    websocketGateway;
    logger = new common_1.Logger(CampaignProcessor_1.name);
    constructor(prisma, whatsappService, websocketGateway) {
        this.prisma = prisma;
        this.whatsappService = whatsappService;
        this.websocketGateway = websocketGateway;
    }
    async handleSendMessage(job) {
        const { campaignId, clientId, contactId, phoneNumber, templateId, variables, } = job.data;
        this.logger.log(`Processing message for campaign ${campaignId}, contact ${contactId}`);
        try {
            const client = await this.prisma.client.findUnique({
                where: { id: clientId },
            });
            if (!client?.whatsappBusinessApiToken || !client?.whatsappPhoneNumberId) {
                throw new Error('WhatsApp credentials not configured');
            }
            const template = await this.prisma.template.findUnique({
                where: { id: templateId },
            });
            if (!template) {
                throw new Error('Template not found');
            }
            const message = await this.prisma.message.create({
                data: {
                    clientId,
                    campaignId,
                    contactId,
                    templateId,
                    phoneNumber,
                    status: enums_1.MessageStatus.PENDING,
                    messageContent: JSON.stringify(variables),
                },
            });
            const templateParams = this.buildTemplateParams(template, variables);
            const result = await this.whatsappService.sendTemplateMessage({
                accessToken: client.whatsappBusinessApiToken,
                phoneNumberId: client.whatsappPhoneNumberId,
                to: phoneNumber,
                templateName: template.name,
                languageCode: template.language,
                components: templateParams,
            });
            if (result.success) {
                await this.prisma.message.update({
                    where: { id: message.id },
                    data: {
                        status: enums_1.MessageStatus.SENT,
                        whatsappMessageId: result.messageId,
                        sentAt: new Date(),
                    },
                });
                await this.updateCampaignCounters(campaignId);
                this.websocketGateway.emitMessageStatus(clientId, {
                    messageId: message.id,
                    campaignId,
                    status: enums_1.MessageStatus.SENT,
                    whatsappMessageId: result.messageId,
                });
                this.logger.log(`Message sent successfully: ${result.messageId}`);
            }
            else {
                await this.prisma.message.update({
                    where: { id: message.id },
                    data: {
                        status: enums_1.MessageStatus.FAILED,
                        errorMessage: result.error,
                    },
                });
                await this.updateCampaignCounters(campaignId);
                this.websocketGateway.emitMessageStatus(clientId, {
                    messageId: message.id,
                    campaignId,
                    status: enums_1.MessageStatus.FAILED,
                    error: result.error,
                });
                this.logger.error(`Message failed: ${result.error}`);
            }
        }
        catch (error) {
            this.logger.error(`Error processing message: ${error.message}`, error.stack);
            const existingMessage = await this.prisma.message.findFirst({
                where: { campaignId, contactId },
            });
            if (existingMessage) {
                await this.prisma.message.update({
                    where: { id: existingMessage.id },
                    data: {
                        status: enums_1.MessageStatus.FAILED,
                        errorMessage: error.message,
                    },
                });
                await this.updateCampaignCounters(campaignId);
                this.websocketGateway.emitMessageStatus(clientId, {
                    messageId: existingMessage.id,
                    campaignId,
                    status: enums_1.MessageStatus.FAILED,
                    error: error.message,
                });
            }
            throw error;
        }
    }
    async updateCampaignCounters(campaignId) {
        const stats = await this.prisma.message.groupBy({
            by: ['status'],
            where: { campaignId },
            _count: { status: true },
        });
        const sentCount = stats.find(s => s.status === enums_1.MessageStatus.SENT)?._count.status || 0;
        const deliveredCount = stats.find(s => s.status === enums_1.MessageStatus.DELIVERED)?._count.status || 0;
        const failedCount = stats.find(s => s.status === enums_1.MessageStatus.FAILED)?._count.status || 0;
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
        });
        if (!campaign)
            return;
        const totalProcessed = sentCount + deliveredCount + failedCount;
        if (totalProcessed >= campaign.totalRecipients) {
            await this.prisma.campaign.update({
                where: { id: campaignId },
                data: {
                    status: enums_1.CampaignStatus.COMPLETED,
                    completedAt: new Date(),
                    sentCount,
                    deliveredCount,
                    failedCount,
                },
            });
            this.websocketGateway.emitCampaignUpdate(campaign.clientId, {
                campaignId,
                status: enums_1.CampaignStatus.COMPLETED,
                sentCount,
                deliveredCount,
                failedCount,
            });
        }
        else {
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
    buildTemplateParams(template, variables) {
        const components = [];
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
        if (template.hasButtons && template.buttons) {
        }
        return components;
    }
};
exports.CampaignProcessor = CampaignProcessor;
__decorate([
    (0, bull_1.Process)('send-message'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CampaignProcessor.prototype, "handleSendMessage", null);
exports.CampaignProcessor = CampaignProcessor = CampaignProcessor_1 = __decorate([
    (0, bull_1.Processor)('campaign-messages'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        whatsapp_service_1.WhatsappService,
        message_gateway_1.MessageGateway])
], CampaignProcessor);
//# sourceMappingURL=campaign.processor.js.map