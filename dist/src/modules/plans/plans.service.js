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
exports.PlansService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
let PlansService = class PlansService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const existingPlan = await this.prisma.plan.findUnique({
            where: { name: dto.name },
        });
        if (existingPlan) {
            throw new common_1.BadRequestException('Plan with this name already exists');
        }
        return this.prisma.plan.create({
            data: dto,
        });
    }
    async findAll(includeInactive = false) {
        return this.prisma.plan.findMany({
            where: includeInactive ? {} : { isActive: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const plan = await this.prisma.plan.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { clients: true },
                },
            },
        });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        return plan;
    }
    async update(id, dto) {
        await this.findOne(id);
        return this.prisma.plan.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id) {
        const plan = await this.findOne(id);
        const clientCount = await this.prisma.client.count({
            where: { planId: id },
        });
        if (clientCount > 0) {
            throw new common_1.BadRequestException(`Cannot delete plan with ${clientCount} active clients`);
        }
        return this.prisma.plan.delete({
            where: { id },
        });
    }
    async getActivePlansForSignup() {
        return this.prisma.plan.findMany({
            where: { isActive: true },
            select: {
                id: true,
                name: true,
                type: true,
                description: true,
                monthlyPrice: true,
                yearlyPrice: true,
                maxContacts: true,
                maxTemplates: true,
                maxCampaignsPerMonth: true,
                maxMessagesPerMonth: true,
                maxContactLists: true,
                whatsappApiEnabled: true,
                analyticsEnabled: true,
                webhookEnabled: true,
                customBrandingEnabled: true,
                prioritySupport: true,
            },
            orderBy: { monthlyPrice: 'asc' },
        });
    }
};
exports.PlansService = PlansService;
exports.PlansService = PlansService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PlansService);
//# sourceMappingURL=plans.service.js.map