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
exports.ContactListsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
let ContactListsService = class ContactListsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(clientId, dto) {
        return this.prisma.contactList.create({
            data: {
                clientId,
                name: dto.name,
                description: dto.description,
            },
        });
    }
    async findAll(clientId, page = 1, limit = 20) {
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
    async findOne(id, clientId) {
        const list = await this.prisma.contactList.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { contacts: true },
                },
            },
        });
        if (!list) {
            throw new common_1.NotFoundException('Contact list not found');
        }
        if (list.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return list;
    }
    async update(id, clientId, dto) {
        await this.findOne(id, clientId);
        return this.prisma.contactList.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id, clientId) {
        await this.findOne(id, clientId);
        const contactCount = await this.prisma.contact.count({
            where: { contactListId: id },
        });
        if (contactCount > 0) {
            throw new common_1.BadRequestException(`Cannot delete list with ${contactCount} contacts. Delete contacts first.`);
        }
        return this.prisma.contactList.delete({
            where: { id },
        });
    }
    async getStats(id, clientId) {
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
            }, {}),
        };
    }
};
exports.ContactListsService = ContactListsService;
exports.ContactListsService = ContactListsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactListsService);
//# sourceMappingURL=contact-lists.service.js.map