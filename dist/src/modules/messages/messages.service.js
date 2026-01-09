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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
const message_gateway_1 = require("../websocket/message.gateway");
const enums_1 = require("../../common/enums");
let MessagesService = class MessagesService {
    prisma;
    whatsappService;
    websocketGateway;
    constructor(prisma, whatsappService, websocketGateway) {
        this.prisma = prisma;
        this.whatsappService = whatsappService;
        this.websocketGateway = websocketGateway;
    }
    async findAll(clientId, filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const skip = (page - 1) * limit;
        const where = { clientId };
        if (filters.campaignId) {
            where.campaignId = filters.campaignId;
        }
        if (filters.status) {
            where.status = filters.status;
        }
        if (filters.phoneNumber) {
            where.phoneNumber = { contains: filters.phoneNumber };
        }
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) {
                where.createdAt.gte = filters.startDate;
            }
            if (filters.endDate) {
                where.createdAt.lte = filters.endDate;
            }
        }
        const [messages, total] = await Promise.all([
            this.prisma.message.findMany({
                where,
                include: {
                    campaign: { select: { name: true } },
                    contact: { select: { name: true, phoneNumber: true } },
                    template: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.message.count({ where }),
        ]);
        return {
            data: messages,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id, clientId) {
        const message = await this.prisma.message.findUnique({
            where: { id },
            include: {
                campaign: true,
                contact: true,
                template: true,
            },
        });
        if (!message) {
            throw new common_1.NotFoundException('Message not found');
        }
        if (message.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return message;
    }
    async getStatistics(clientId, filters) {
        const where = { clientId };
        if (filters.campaignId) {
            where.campaignId = filters.campaignId;
        }
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) {
                where.createdAt.gte = filters.startDate;
            }
            if (filters.endDate) {
                where.createdAt.lte = filters.endDate;
            }
        }
        const [total, statusStats] = await Promise.all([
            this.prisma.message.count({ where }),
            this.prisma.message.groupBy({
                by: ['status'],
                where,
                _count: { status: true },
            }),
        ]);
        const statusCounts = statusStats.reduce((acc, item) => {
            acc[item.status] = item._count.status;
            return acc;
        }, {});
        return {
            total,
            pending: statusCounts[enums_1.MessageStatus.PENDING] || 0,
            queued: statusCounts[enums_1.MessageStatus.QUEUED] || 0,
            sent: statusCounts[enums_1.MessageStatus.SENT] || 0,
            delivered: statusCounts[enums_1.MessageStatus.DELIVERED] || 0,
            read: statusCounts[enums_1.MessageStatus.READ] || 0,
            failed: statusCounts[enums_1.MessageStatus.FAILED] || 0,
        };
    }
    async getFailedMessages(clientId, filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const skip = (page - 1) * limit;
        const where = {
            clientId,
            status: enums_1.MessageStatus.FAILED,
        };
        if (filters.campaignId) {
            where.campaignId = filters.campaignId;
        }
        const [messages, total] = await Promise.all([
            this.prisma.message.findMany({
                where,
                include: {
                    campaign: { select: { name: true } },
                    contact: { select: { name: true, phoneNumber: true } },
                },
                orderBy: { failedAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.message.count({ where }),
        ]);
        return {
            data: messages,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async retryMessage(id, clientId) {
        const message = await this.findOne(id, clientId);
        if (message.status !== enums_1.MessageStatus.FAILED) {
            throw new common_1.BadRequestException('Only failed messages can be retried');
        }
        const client = await this.prisma.client.findUnique({
            where: { id: clientId },
        });
        if (!client?.whatsappBusinessApiToken || !client?.whatsappPhoneNumberId) {
            throw new common_1.BadRequestException('WhatsApp credentials not configured');
        }
        const template = await this.prisma.template.findUnique({
            where: { id: message.templateId },
        });
        if (!template) {
            throw new common_1.BadRequestException('Template not found');
        }
        const templateParams = this.buildTemplateParams(template, message.messageContent);
        const result = await this.whatsappService.sendTemplateMessage({
            accessToken: client.whatsappBusinessApiToken,
            phoneNumberId: client.whatsappPhoneNumberId,
            to: message.phoneNumber,
            templateName: template.name,
            languageCode: template.language,
            components: templateParams,
        });
        if (result.success) {
            const updatedMessage = await this.prisma.message.update({
                where: { id },
                data: {
                    status: enums_1.MessageStatus.SENT,
                    whatsappMessageId: result.messageId,
                    sentAt: new Date(),
                    errorCode: null,
                    errorMessage: null,
                },
            });
            this.websocketGateway.emitMessageStatus(clientId, {
                messageId: id,
                campaignId: message.campaignId,
                status: enums_1.MessageStatus.SENT,
                whatsappMessageId: result.messageId,
            });
            return updatedMessage;
        }
        else {
            throw new common_1.BadRequestException(`Retry failed: ${result.error}`);
        }
    }
    async retryFailedMessages(clientId, campaignId) {
        const failedMessages = await this.prisma.message.findMany({
            where: {
                clientId,
                campaignId,
                status: enums_1.MessageStatus.FAILED,
            },
            take: 100,
        });
        const results = {
            total: failedMessages.length,
            retried: 0,
            failed: 0,
        };
        for (const message of failedMessages) {
            try {
                await this.retryMessage(message.id, clientId);
                results.retried++;
            }
            catch (error) {
                results.failed++;
            }
        }
        return results;
    }
    buildTemplateParams(template, messageContent) {
        let variables = messageContent;
        if (typeof messageContent === 'string') {
            try {
                variables = JSON.parse(messageContent);
            }
            catch {
                variables = {};
            }
        }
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
            if (bodyParams.length > 0) {
                components.push({
                    type: 'body',
                    parameters: bodyParams,
                });
            }
        }
        return components;
    }
    async delete(id, clientId) {
        const message = await this.findOne(id, clientId);
        if (message.status !== enums_1.MessageStatus.FAILED && message.status !== enums_1.MessageStatus.PENDING) {
            throw new common_1.BadRequestException('Only failed or pending messages can be deleted');
        }
        return this.prisma.message.delete({
            where: { id },
        });
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        whatsapp_service_1.WhatsappService,
        message_gateway_1.MessageGateway])
], MessagesService);
//# sourceMappingURL=messages.service.js.map