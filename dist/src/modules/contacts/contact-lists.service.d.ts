import { PrismaService } from '../../database/prisma.service';
export declare class ContactListsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(clientId: string, dto: {
        name: string;
        description?: string;
    }): Promise<{
        name: string;
        id: string;
        clientId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        totalContacts: number;
    }>;
    findAll(clientId: string, page?: number, limit?: number): Promise<{
        data: ({
            _count: {
                contacts: number;
            };
        } & {
            name: string;
            id: string;
            clientId: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            totalContacts: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, clientId: string): Promise<{
        _count: {
            contacts: number;
        };
    } & {
        name: string;
        id: string;
        clientId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        totalContacts: number;
    }>;
    update(id: string, clientId: string, dto: {
        name?: string;
        description?: string;
    }): Promise<{
        name: string;
        id: string;
        clientId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        totalContacts: number;
    }>;
    delete(id: string, clientId: string): Promise<{
        name: string;
        id: string;
        clientId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        totalContacts: number;
    }>;
    getStats(id: string, clientId: string): Promise<{
        total: number;
        byStatus: Record<string, number>;
    }>;
}
