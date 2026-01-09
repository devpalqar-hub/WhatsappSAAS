import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ContactStatus } from '../../common/enums';

@Injectable()
export class ContactListsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clientId: string, dto: {
    name: string;
    description?: string;
  }) {
    return this.prisma.contactList.create({
      data: {
        clientId,
        name: dto.name,
        description: dto.description,
      },
    });
  }

  async findAll(clientId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [lists, total] = await Promise.all([
      this.prisma.contactList.findMany({
        where: { clientId },
        include: {
          _count: {
            select: { contacts: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.contactList.count({
        where: { clientId },
      }),
    ]);

    return {
      data: lists,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, clientId: string) {
    const list = await this.prisma.contactList.findUnique({
      where: { id },
      include: {
        _count: {
          select: { contacts: true },
        },
      },
    });

    if (!list) {
      throw new NotFoundException('Contact list not found');
    }

    if (list.clientId !== clientId) {
      throw new ForbiddenException('Access denied');
    }

    return list;
  }

  async update(id: string, clientId: string, dto: {
    name?: string;
    description?: string;
  }) {
    await this.findOne(id, clientId);

    return this.prisma.contactList.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string, clientId: string) {
    await this.findOne(id, clientId);

    // Check if list has contacts
    const contactCount = await this.prisma.contact.count({
      where: { contactListId: id },
    });

    if (contactCount > 0) {
      throw new BadRequestException(
        `Cannot delete list with ${contactCount} contacts. Delete contacts first.`,
      );
    }

    return this.prisma.contactList.delete({
      where: { id },
    });
  }

  async getStats(id: string, clientId: string) {
    await this.findOne(id, clientId);

    const stats = await this.prisma.contact.groupBy({
      by: ['status'],
      where: { contactListId: id },
      _count: true,
    });

    return {
      total: await this.prisma.contact.count({
        where: { contactListId: id },
      }),
      byStatus: stats.reduce((acc, stat) => {
        acc[stat.status] = stat._count;
        return acc;
      }, {} as Record<string, number>),
    };
  }
}
