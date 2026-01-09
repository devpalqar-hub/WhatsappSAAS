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
exports.ContactsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const enums_1 = require("../../common/enums");
let ContactsService = class ContactsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(clientId, dto) {
        const list = await this.prisma.contactList.findFirst({
            where: {
                id: dto.contactListId,
                clientId,
            },
        });
        if (!list) {
            throw new common_1.BadRequestException('Contact list not found');
        }
        const existing = await this.prisma.contact.findFirst({
            where: {
                clientId,
                contactListId: dto.contactListId,
                phoneNumber: dto.phoneNumber,
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Contact already exists in this list');
        }
        const contact = await this.prisma.contact.create({
            data: {
                clientId,
                contactListId: dto.contactListId,
                phoneNumber: dto.phoneNumber,
                countryCode: dto.countryCode || '+91',
                name: dto.name,
                email: dto.email,
                customField1: dto.customField1,
                customField2: dto.customField2,
                customField3: dto.customField3,
                customField4: dto.customField4,
                customField5: dto.customField5,
                status: enums_1.ContactStatus.ACTIVE,
                optInDate: new Date(),
            },
        });
        await this.prisma.contactList.update({
            where: { id: dto.contactListId },
            data: {
                totalContacts: {
                    increment: 1,
                },
            },
        });
        await this.prisma.client.update({
            where: { id: clientId },
            data: {
                contactsCount: {
                    increment: 1,
                },
            },
        });
        return contact;
    }
    async bulkCreate(clientId, contactListId, contacts) {
        const list = await this.prisma.contactList.findFirst({
            where: {
                id: contactListId,
                clientId,
            },
        });
        if (!list) {
            throw new common_1.BadRequestException('Contact list not found');
        }
        const created = [];
        const errors = [];
        for (const contact of contacts) {
            try {
                const existing = await this.prisma.contact.findFirst({
                    where: {
                        clientId,
                        contactListId,
                        phoneNumber: contact.phoneNumber,
                    },
                });
                if (existing) {
                    errors.push({
                        phoneNumber: contact.phoneNumber,
                        error: 'Already exists',
                    });
                    continue;
                }
                const newContact = await this.prisma.contact.create({
                    data: {
                        clientId,
                        contactListId,
                        phoneNumber: contact.phoneNumber,
                        countryCode: contact.countryCode || '+91',
                        name: contact.name,
                        email: contact.email,
                        customField1: contact.customField1,
                        customField2: contact.customField2,
                        customField3: contact.customField3,
                        customField4: contact.customField4,
                        customField5: contact.customField5,
                        status: enums_1.ContactStatus.ACTIVE,
                        optInDate: new Date(),
                    },
                });
                created.push(newContact);
            }
            catch (error) {
                errors.push({
                    phoneNumber: contact.phoneNumber,
                    error: error.message,
                });
            }
        }
        if (created.length > 0) {
            await Promise.all([
                this.prisma.contactList.update({
                    where: { id: contactListId },
                    data: {
                        totalContacts: {
                            increment: created.length,
                        },
                    },
                }),
                this.prisma.client.update({
                    where: { id: clientId },
                    data: {
                        contactsCount: {
                            increment: created.length,
                        },
                    },
                }),
            ]);
        }
        return {
            success: created.length,
            failed: errors.length,
            created,
            errors,
        };
    }
    async findAll(clientId, contactListId, filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const skip = (page - 1) * limit;
        const where = {
            clientId,
            contactListId,
        };
        if (filters.status) {
            where.status = filters.status;
        }
        if (filters.search) {
            where.OR = [
                { phoneNumber: { contains: filters.search } },
                { name: { contains: filters.search } },
                { email: { contains: filters.search } },
            ];
        }
        const [contacts, total] = await Promise.all([
            this.prisma.contact.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.contact.count({ where }),
        ]);
        return {
            data: contacts,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id, clientId) {
        const contact = await this.prisma.contact.findUnique({
            where: { id },
            include: {
                contactList: true,
            },
        });
        if (!contact) {
            throw new common_1.NotFoundException('Contact not found');
        }
        if (contact.clientId !== clientId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return contact;
    }
    async update(id, clientId, dto) {
        await this.findOne(id, clientId);
        return this.prisma.contact.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id, clientId) {
        const contact = await this.findOne(id, clientId);
        await this.prisma.contact.delete({
            where: { id },
        });
        await Promise.all([
            this.prisma.contactList.update({
                where: { id: contact.contactListId },
                data: {
                    totalContacts: {
                        decrement: 1,
                    },
                },
            }),
            this.prisma.client.update({
                where: { id: clientId },
                data: {
                    contactsCount: {
                        decrement: 1,
                    },
                },
            }),
        ]);
        return { message: 'Contact deleted successfully' };
    }
    async optOut(id, clientId) {
        await this.findOne(id, clientId);
        return this.prisma.contact.update({
            where: { id },
            data: {
                status: enums_1.ContactStatus.OPTED_OUT,
                optOutDate: new Date(),
            },
        });
    }
    async optIn(id, clientId) {
        await this.findOne(id, clientId);
        return this.prisma.contact.update({
            where: { id },
            data: {
                status: enums_1.ContactStatus.ACTIVE,
                optInDate: new Date(),
                optOutDate: null,
            },
        });
    }
};
exports.ContactsService = ContactsService;
exports.ContactsService = ContactsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactsService);
//# sourceMappingURL=contacts.service.js.map