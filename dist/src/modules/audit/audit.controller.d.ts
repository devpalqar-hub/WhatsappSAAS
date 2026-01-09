import { AuditService } from './audit.service';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    findAll(clientId: string, role: string, userId?: string, entity?: string, action?: string, startDate?: string, endDate?: string, page?: number, limit?: number): Promise<{
        data: ({
            user: {
                email: string;
                role: import(".prisma/client").$Enums.UserRole;
                firstName: string;
                lastName: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            action: string;
            entity: string;
            entityId: string | null;
            ipAddress: string | null;
            userAgent: string | null;
            oldValue: import("@prisma/client/runtime/library").JsonValue | null;
            newValue: import("@prisma/client/runtime/library").JsonValue | null;
            userId: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getActivitySummary(clientId: string, role: string, startDate?: string, endDate?: string): Promise<{
        byAction: {
            action: string;
            count: number;
        }[];
        byEntity: {
            entity: string;
            count: number;
        }[];
        topUsers: {
            userId: string | null;
            count: number;
        }[];
    }>;
    findOne(id: string): Promise<({
        user: {
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            firstName: string;
            lastName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        action: string;
        entity: string;
        entityId: string | null;
        ipAddress: string | null;
        userAgent: string | null;
        oldValue: import("@prisma/client/runtime/library").JsonValue | null;
        newValue: import("@prisma/client/runtime/library").JsonValue | null;
        userId: string | null;
    }) | null>;
}
