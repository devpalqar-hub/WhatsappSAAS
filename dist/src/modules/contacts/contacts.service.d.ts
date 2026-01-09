import { PrismaService } from '../../database/prisma.service';
import { ContactStatus } from '../../common/enums';
export declare class ContactsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(clientId: string, dto: {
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
    }): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        contactListId: string;
        countryCode: string;
        customField1: string | null;
        customField2: string | null;
        customField3: string | null;
        customField4: string | null;
        customField5: string | null;
        optInDate: Date | null;
        optOutDate: Date | null;
    }>;
    bulkCreate(clientId: string, contactListId: string, contacts: any[]): Promise<{
        success: number;
        failed: number;
        created: any[];
        errors: any[];
    }>;
    findAll(clientId: string, contactListId: string, filters: {
        page?: number;
        limit?: number;
        status?: ContactStatus;
        search?: string;
    }): Promise<{
        data: {
            name: string | null;
            id: string;
            email: string | null;
            clientId: string;
            phoneNumber: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.ContactStatus;
            contactListId: string;
            countryCode: string;
            customField1: string | null;
            customField2: string | null;
            customField3: string | null;
            customField4: string | null;
            customField5: string | null;
            optInDate: Date | null;
            optOutDate: Date | null;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, clientId: string): Promise<{
        contactList: {
            name: string;
            id: string;
            clientId: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            totalContacts: number;
        };
    } & {
        name: string | null;
        id: string;
        email: string | null;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        contactListId: string;
        countryCode: string;
        customField1: string | null;
        customField2: string | null;
        customField3: string | null;
        customField4: string | null;
        customField5: string | null;
        optInDate: Date | null;
        optOutDate: Date | null;
    }>;
    update(id: string, clientId: string, dto: any): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        contactListId: string;
        countryCode: string;
        customField1: string | null;
        customField2: string | null;
        customField3: string | null;
        customField4: string | null;
        customField5: string | null;
        optInDate: Date | null;
        optOutDate: Date | null;
    }>;
    delete(id: string, clientId: string): Promise<{
        message: string;
    }>;
    optOut(id: string, clientId: string): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        contactListId: string;
        countryCode: string;
        customField1: string | null;
        customField2: string | null;
        customField3: string | null;
        customField4: string | null;
        customField5: string | null;
        optInDate: Date | null;
        optOutDate: Date | null;
    }>;
    optIn(id: string, clientId: string): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        clientId: string;
        phoneNumber: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        contactListId: string;
        countryCode: string;
        customField1: string | null;
        customField2: string | null;
        customField3: string | null;
        customField4: string | null;
        customField5: string | null;
        optInDate: Date | null;
        optOutDate: Date | null;
    }>;
}
