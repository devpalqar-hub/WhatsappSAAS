import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ContactStatus } from '../../common/enums';

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clientId: string, dto: {
    contactListId: string;
    phoneNumber: string;
    countryCode?: string;
    name?: string;
    email?: string;
    customField1?: string;
    customField2?: string;
    customField3?: string;
    customField4?: string;
    customField5?: string;
  }) {
    // Verify contact list belongs to client
    const list = await this.prisma.contactList.findFirst({
      where: {
        id: dto.contactListId,
        clientId,
      },
    });

    if (!list) {
      throw new BadRequestException('Contact list not found');
    }

    // Check for duplicate
    const existing = await this.prisma.contact.findFirst({
      where: {
        clientId,
        contactListId: dto.contactListId,
        phoneNumber: dto.phoneNumber,
      },
    });

    if (existing) {
      throw new BadRequestException('Contact already exists in this list');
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
        status: ContactStatus.ACTIVE,
        optInDate: new Date(),
      },
    });

    // Update contact list count
    await this.prisma.contactList.update({
      where: { id: dto.contactListId },
      data: {
        totalContacts: {
          increment: 1,
        },
      },
    });

    // Update client contact count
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

  async bulkCreate(clientId: string, contactListId: string, contacts: any[]) {
    // Verify contact list belongs to client
    const list = await this.prisma.contactList.findFirst({
      where: {
        id: contactListId,
        clientId,
      },
    });

    if (!list) {
      throw new BadRequestException('Contact list not found');
    }

    const created: any[] = [];
    const errors: any[] = [];

    for (const contact of contacts) {
      try {
        // Check for duplicate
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
            status: ContactStatus.ACTIVE,
            optInDate: new Date(),
          },
        });

        created.push(newContact);
      } catch (error) {
        errors.push({
          phoneNumber: contact.phoneNumber,
          error: error.message,
        });
      }
    }

    // Update counts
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

  async findAll(clientId: string, contactListId: string, filters: {
    page?: number;
    limit?: number;
    status?: ContactStatus;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {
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

  async findOne(id: string, clientId: string) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      include: {
        contactList: true,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    if (contact.clientId !== clientId) {
      throw new ForbiddenException('Access denied');
    }

    return contact;
  }

  async update(id: string, clientId: string, dto: any) {
    await this.findOne(id, clientId);

    return this.prisma.contact.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string, clientId: string) {
    const contact = await this.findOne(id, clientId);

    await this.prisma.contact.delete({
      where: { id },
    });

    // Update counts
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

  async optOut(id: string, clientId: string) {
    await this.findOne(id, clientId);

    return this.prisma.contact.update({
      where: { id },
      data: {
        status: ContactStatus.OPTED_OUT,
        optOutDate: new Date(),
      },
    });
  }

  async optIn(id: string, clientId: string) {
    await this.findOne(id, clientId);

    return this.prisma.contact.update({
      where: { id },
      data: {
        status: ContactStatus.ACTIVE,
        optInDate: new Date(),
        optOutDate: null,
      },
    });
  }
}
