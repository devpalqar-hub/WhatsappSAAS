import { PrismaService } from '../../database/prisma.service';
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    log(data: {
        clientId?: string;
        userId: string;
        action: string;
        entity: string;
        entityId?: string;
        metadata?: any;
        ipAddress?: string;
        userAgent?: string;
    }): Promise<{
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
    }>;
    findAll(filters: {
        clientId?: string;
        userId?: string;
        entity?: string;
        action?: string;
        startDate?: Date;
        endDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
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
    getActivitySummary(filters: {
        clientId?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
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
    logUserAction(req: any, entity: string, entityId?: string, metadata?: any): Promise<{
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
    } | undefined>;
}
