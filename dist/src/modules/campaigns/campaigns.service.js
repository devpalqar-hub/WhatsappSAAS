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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const bull_1 = require("@nestjs/bull");
const prisma_service_1 = require("../../database/prisma.service");
const message_gateway_1 = require("../websocket/message.gateway");
const enums_1 = require("../../common/enums");
const schedule_1 = require("@nestjs/schedule");
let CampaignsService = class CampaignsService {
    prisma;
    campaignQueue;
    websocketGateway;
    constructor(prisma, campaignQueue, websocketGateway) {
        this.prisma = prisma;
        this.campaignQueue = campaignQueue;
        this.websocketGateway = websocketGateway;
    }
    async create(clientId, dto) {
        const template = await this.prisma.template.findUnique({
            where: { id: dto.templateId },
        });
        if (!template) {
            throw new common_1.BadRequestException('Template not found');
        }
        if (template.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied to template');
        }
        if (template.status !== 'APPROVED') {
            throw new common_1.BadRequestException('Template must be approved before creating campaign');
        }
        const contactList = await this.prisma.contactList.findUnique({
            where: {
                id: dto.contactListId,
            },
        });
        if (!contactList || contactList.clientId !== clientId) {
            throw new common_1.BadRequestException('Contact list not found');
        }
        const totalContacts = await this.prisma.contact.count({
            where: {
                contactListId: dto.contactListId,
                clientId,
                status: 'ACTIVE',
            },
        });
        if (totalContacts === 0) {
            throw new common_1.BadRequestException('No contacts found in selected lists');
        }
        const client = await this.prisma.client.findUnique({
            where: { id: clientId },
            include: { plan: true },
        });
        if (!client) {
            throw new common_1.BadRequestException('Client not found');
        }
        const isScheduled = dto.scheduledAt && new Date(dto.scheduledAt) > new Date();
        return this.prisma.campaign.create({
            data: {
                clientId,
                name: dto.name,
                templateId: dto.templateId,
                contactListId: dto.contactListId,
                createdById: clientId,
                scheduledAt: dto.scheduledAt || null,
                variableMapping: dto.variables,
                totalRecipients: totalContacts,
                status: isScheduled ? enums_1.CampaignStatus.SCHEDULED : enums_1.CampaignStatus.PENDING,
            },
            include: {
                template: true,
            },
        });
    }
    async findAll(clientId, filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const skip = (page - 1) * limit;
        const where = { clientId };
        if (filters.status) {
            where.status = filters.status;
        }
        if (filters.search) {
            where.name = { contains: filters.search };
        }
        const [campaigns, total] = await Promise.all([
            this.prisma.campaign.findMany({
                where,
                include: {
                    template: { select: { name: true, category: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.campaign.count({ where }),
        ]);
        return {
            data: campaigns,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id, clientId) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                template: true,
            },
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        if (campaign.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return campaign;
    }
    async update(id, clientId, dto) {
        const campaign = await this.findOne(id, clientId);
        if (campaign.status === enums_1.CampaignStatus.COMPLETED || campaign.status === enums_1.CampaignStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Cannot update campaign in progress or completed');
        }
        return this.prisma.campaign.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id, clientId) {
        const campaign = await this.findOne(id, clientId);
        if (campaign.status === enums_1.CampaignStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Cannot delete campaign in progress');
        }
        await this.prisma.message.deleteMany({
            where: { campaignId: id },
        });
        return this.prisma.campaign.delete({
            where: { id },
        });
    }
    async startCampaign(id, clientId) {
        const campaign = await this.findOne(id, clientId);
        if (campaign.status !== enums_1.CampaignStatus.PENDING && campaign.status !== enums_1.CampaignStatus.SCHEDULED) {
            throw new common_1.BadRequestException('Campaign cannot be started');
        }
        const contacts = await this.prisma.contact.findMany({
            where: {
                contactListId: campaign.contactListId,
                clientId,
                status: 'ACTIVE',
            },
        });
        if (contacts.length === 0) {
            throw new common_1.BadRequestException('No contacts available');
        }
        await this.prisma.campaign.update({
            where: { id },
            data: {
                status: enums_1.CampaignStatus.IN_PROGRESS,
                startedAt: new Date(),
                totalRecipients: contacts.length,
            },
        });
        for (const contact of contacts) {
            await this.campaignQueue.add('send-message', {
                campaignId: id,
                clientId,
                contactId: contact.id,
                phoneNumber: contact.phoneNumber,
                templateId: campaign.templateId,
                variables: this.mergeVariables(campaign.variableMapping, {
                    customField1: contact.customField1,
                    customField2: contact.customField2,
                    customField3: contact.customField3,
                    customField4: contact.customField4,
                    customField5: contact.customField5,
                }),
            });
        }
        this.websocketGateway.emitCampaignUpdate(clientId, {
            campaignId: id,
            status: enums_1.CampaignStatus.IN_PROGRESS,
            totalRecipients: contacts.length,
        });
        return { message: 'Campaign started successfully', totalQueued: contacts.length };
    }
    async pauseCampaign(id, clientId) {
        const campaign = await this.findOne(id, clientId);
        if (campaign.status !== enums_1.CampaignStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Only in-progress campaigns can be paused');
        }
        const jobs = await this.campaignQueue.getJobs(['waiting', 'active']);
        for (const job of jobs) {
            if (job.data.campaignId === id) {
                await job.remove();
            }
        }
        const updatedCampaign = await this.prisma.campaign.update({
            where: { id },
            data: { status: enums_1.CampaignStatus.PAUSED },
        });
        this.websocketGateway.emitCampaignUpdate(clientId, {
            campaignId: id,
            status: enums_1.CampaignStatus.PAUSED,
        });
        return updatedCampaign;
    }
    async resumeCampaign(id, clientId) {
        const campaign = await this.findOne(id, clientId);
        if (campaign.status !== enums_1.CampaignStatus.PAUSED) {
            throw new common_1.BadRequestException('Only paused campaigns can be resumed');
        }
        const sentContacts = await this.prisma.message.findMany({
            where: { campaignId: id },
            select: { contactId: true },
        });
        const sentContactIds = sentContacts.map(m => m.contactId);
        const pendingContacts = await this.prisma.contact.findMany({
            where: {
                contactListId: campaign.contactListId,
                clientId,
                status: 'ACTIVE',
                id: { notIn: sentContactIds },
            },
        });
        for (const contact of pendingContacts) {
            await this.campaignQueue.add('send-message', {
                campaignId: id,
                clientId,
                contactId: contact.id,
                phoneNumber: contact.phoneNumber,
                templateId: campaign.templateId,
                variables: this.mergeVariables(campaign.variableMapping, {
                    customField1: contact.customField1,
                    customField2: contact.customField2,
                    customField3: contact.customField3,
                    customField4: contact.customField4,
                    customField5: contact.customField5,
                }),
            });
        }
        const updatedCampaign = await this.prisma.campaign.update({
            where: { id },
            data: { status: enums_1.CampaignStatus.IN_PROGRESS },
        });
        this.websocketGateway.emitCampaignUpdate(clientId, {
            campaignId: id,
            status: enums_1.CampaignStatus.IN_PROGRESS,
        });
        return updatedCampaign;
    }
    async processScheduledCampaigns() {
        const now = new Date();
        const scheduledCampaigns = await this.prisma.campaign.findMany({
            where: {
                status: enums_1.CampaignStatus.SCHEDULED,
                scheduledAt: { lte: now },
            },
        });
        for (const campaign of scheduledCampaigns) {
            await this.startCampaign(campaign.id, campaign.clientId);
        }
    }
    mergeVariables(campaignVariables, contactFields) {
        return {
            ...campaignVariables,
            ...contactFields,
        };
    }
    async getStats(id, clientId) {
        const campaign = await this.findOne(id, clientId);
        const stats = await this.prisma.message.groupBy({
            by: ['status'],
            where: { campaignId: id },
            _count: { status: true },
        });
        const statusCounts = stats.reduce((acc, item) => {
            acc[item.status] = item._count.status;
            return acc;
        }, {});
        return {
            campaignId: id,
            status: campaign.status,
            totalRecipients: campaign.totalRecipients,
            sent: statusCounts['SENT'] || 0,
            delivered: statusCounts['DELIVERED'] || 0,
            read: statusCounts['READ'] || 0,
            failed: statusCounts['FAILED'] || 0,
            pending: statusCounts['PENDING'] || 0,
        };
    }
};
exports.CampaignsService = CampaignsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CampaignsService.prototype, "processScheduledCampaigns", null);
exports.CampaignsService = CampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, bull_1.InjectQueue)('campaign-messages')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object, message_gateway_1.MessageGateway])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map