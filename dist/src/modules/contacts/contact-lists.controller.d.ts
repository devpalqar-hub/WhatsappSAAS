import { ContactListsService } from './contact-lists.service';
import { CreateContactListDto } from './dto/create-contact-list.dto';
import { UpdateContactListDto } from './dto/update-contact-list.dto';
export declare class ContactListsController {
    private readonly contactListsService;
    constructor(contactListsService: ContactListsService);
    create(clientId: string, createDto: CreateContactListDto): Promise<{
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
    getStats(id: string, clientId: string): Promise<{
        total: number;
        byStatus: Record<string, number>;
    }>;
    update(id: string, clientId: string, updateDto: UpdateContactListDto): Promise<{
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
}
