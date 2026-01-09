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
exports.TemplatesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
const message_gateway_1 = require("../websocket/message.gateway");
const enums_1 = require("../../common/enums");
let TemplatesService = class TemplatesService {
    prisma;
    whatsappService;
    websocketGateway;
    constructor(prisma, whatsappService, websocketGateway) {
        this.prisma = prisma;
        this.whatsappService = whatsappService;
        this.websocketGateway = websocketGateway;
    }
    async create(clientId, dto) {
        const client = await this.prisma.client.findUnique({
            where: { id: clientId },
            include: { plan: true },
        });
        if (!client) {
            throw new common_1.BadRequestException('Client not found');
        }
        const templateCount = await this.prisma.template.count({
            where: { clientId },
        });
        if (templateCount >= client.plan.maxTemplates) {
            throw new common_1.BadRequestException(`Template limit reached (${client.plan.maxTemplates}). Upgrade your plan.`);
        }
        return this.prisma.template.create({
            data: {
                clientId,
                name: dto.name,
                category: dto.category,
                language: dto.language || 'en',
                headerType: dto.headerType,
                headerContent: dto.headerContent,
                bodyText: dto.bodyText,
                footerText: dto.footerText,
                variables: dto.variables,
                hasButtons: dto.hasButtons || false,
                buttons: dto.buttons,
                mediaUrl: dto.mediaUrl,
                mediaType: dto.mediaType,
                status: enums_1.TemplateStatus.PENDING,
            },
        });
    }
    async findAll(clientId, filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const skip = (page - 1) * limit;
        const where = { clientId };
        if (filters.category) {
            where.category = filters.category;
        }
        if (filters.status) {
            where.status = filters.status;
        }
        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search } },
                { bodyText: { contains: filters.search } },
            ];
        }
        const [templates, total] = await Promise.all([
            this.prisma.template.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.template.count({ where }),
        ]);
        return {
            data: templates,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id, clientId) {
        const template = await this.prisma.template.findUnique({
            where: { id },
        });
        if (!template) {
            throw new common_1.NotFoundException('Template not found');
        }
        if (template.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return template;
    }
    async update(id, clientId, dto) {
        const template = await this.findOne(id, clientId);
        if (template.status === enums_1.TemplateStatus.APPROVED) {
            throw new common_1.BadRequestException('Cannot update approved template');
        }
        return this.prisma.template.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id, clientId) {
        await this.findOne(id, clientId);
        const campaignCount = await this.prisma.campaign.count({
            where: { templateId: id },
        });
        if (campaignCount > 0) {
            throw new common_1.BadRequestException(`Cannot delete template used in ${campaignCount} campaigns`);
        }
        return this.prisma.template.delete({
            where: { id },
        });
    }
    async submitForVerification(id, clientId) {
        const template = await this.findOne(id, clientId);
        if (template.status !== enums_1.TemplateStatus.PENDING) {
            throw new common_1.BadRequestException('Template is not in pending status');
        }
        const client = await this.prisma.client.findUnique({
            where: { id: clientId },
        });
        if (!client?.whatsappBusinessApiToken || !client?.whatsappBusinessAccountId) {
            throw new common_1.BadRequestException('WhatsApp API credentials not configured. Please configure in settings.');
        }
        const components = this.whatsappService.buildTemplateComponents({
            headerType: template.headerType || undefined,
            headerContent: template.headerContent || undefined,
            bodyText: template.bodyText,
            footerText: template.footerText || undefined,
            buttons: template.buttons,
            variables: template.variables,
        });
        const result = await this.whatsappService.createTemplate({
            accessToken: client.whatsappBusinessApiToken,
            businessAccountId: client.whatsappBusinessAccountId,
            name: template.name,
            category: template.category.toLowerCase(),
            language: template.language,
            components,
        });
        if (result.success) {
            const updatedTemplate = await this.prisma.template.update({
                where: { id },
                data: {
                    whatsappTemplateId: result.templateId,
                    status: enums_1.TemplateStatus.PENDING,
                },
            });
            this.websocketGateway.emitTemplateStatusUpdate(clientId, {
                templateId: id,
                status: enums_1.TemplateStatus.PENDING,
            });
            return updatedTemplate;
        }
        else {
            throw new common_1.BadRequestException(`Failed to submit template: ${result.error}`);
        }
    }
    async approveTemplate(id, whatsappTemplateId) {
        const template = await this.prisma.template.update({
            where: { id },
            data: {
                status: enums_1.TemplateStatus.APPROVED,
                verifiedAt: new Date(),
                whatsappTemplateId: whatsappTemplateId || undefined,
            },
        });
        this.websocketGateway.emitTemplateStatusUpdate(template.clientId, {
            templateId: id,
            status: enums_1.TemplateStatus.APPROVED,
        });
        return template;
    }
    async rejectTemplate(id, reason) {
        const template = await this.prisma.template.update({
            where: { id },
            data: {
                status: enums_1.TemplateStatus.REJECTED,
                rejectionReason: reason,
            },
        });
        this.websocketGateway.emitTemplateStatusUpdate(template.clientId, {
            templateId: id,
            status: enums_1.TemplateStatus.REJECTED,
            rejectionReason: reason,
        });
        return template;
    }
    async checkTemplateStatus(id, clientId) {
        const template = await this.findOne(id, clientId);
        if (!template.whatsappTemplateId) {
            throw new common_1.BadRequestException('Template not submitted to WhatsApp yet');
        }
        const client = await this.prisma.client.findUnique({
            where: { id: clientId },
        });
        if (!client?.whatsappBusinessApiToken || !client?.whatsappBusinessAccountId) {
            throw new common_1.BadRequestException('WhatsApp API credentials not configured');
        }
        const result = await this.whatsappService.getTemplateStatus({
            accessToken: client.whatsappBusinessApiToken,
            businessAccountId: client.whatsappBusinessAccountId,
            templateName: template.name,
        });
        if (result.success && result.status) {
            if (result.status === 'APPROVED' && template.status !== enums_1.TemplateStatus.APPROVED) {
                await this.approveTemplate(id);
            }
            else if (result.status === 'REJECTED' && template.status !== enums_1.TemplateStatus.REJECTED) {
                await this.rejectTemplate(id, 'Rejected by WhatsApp');
            }
        }
        return result;
    }
};
exports.TemplatesService = TemplatesService;
exports.TemplatesService = TemplatesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        whatsapp_service_1.WhatsappService,
        message_gateway_1.MessageGateway])
], TemplatesService);
//# sourceMappingURL=templates.service.js.map