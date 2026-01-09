import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PlanType } from '../../common/enums';

@Injectable()
export class PlansService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: {
    name: string;
    type: PlanType;
    description?: string;
    monthlyPrice: number;
    yearlyPrice: number;
    maxContacts: number;
    maxTemplates: number;
    maxCampaignsPerMonth: number;
    maxMessagesPerMonth: number;
    maxContactLists: number;
    whatsappApiEnabled?: boolean;
    analyticsEnabled?: boolean;
    webhookEnabled?: boolean;
    customBrandingEnabled?: boolean;
    prioritySupport?: boolean;
  }) {
    const existingPlan = await this.prisma.plan.findUnique({
      where: { name: dto.name },
    });

    if (existingPlan) {
      throw new BadRequestException('Plan with this name already exists');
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

  async findOne(id: string) {
    const plan = await this.prisma.plan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { clients: true },
        },
      },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async update(id: string, dto: Partial<{
    name: string;
    description: string;
    monthlyPrice: number;
    yearlyPrice: number;
    maxContacts: number;
    maxTemplates: number;
    maxCampaignsPerMonth: number;
    maxMessagesPerMonth: number;
    maxContactLists: number;
    whatsappApiEnabled: boolean;
    analyticsEnabled: boolean;
    webhookEnabled: boolean;
    customBrandingEnabled: boolean;
    prioritySupport: boolean;
    isActive: boolean;
  }>) {
    await this.findOne(id); // Check existence

    return this.prisma.plan.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    const plan = await this.findOne(id);

    const clientCount = await this.prisma.client.count({
      where: { planId: id },
    });

    if (clientCount > 0) {
      throw new BadRequestException(`Cannot delete plan with ${clientCount} active clients`);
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
}
