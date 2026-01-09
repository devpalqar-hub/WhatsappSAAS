import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../database/prisma.service';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    private readonly prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    validate(payload: any): Promise<{
        client: ({
            plan: {
                type: import(".prisma/client").$Enums.PlanType;
                name: string;
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                monthlyPrice: import("@prisma/client/runtime/library").Decimal;
                yearlyPrice: import("@prisma/client/runtime/library").Decimal;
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
            };
        } & {
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            businessName: string;
            businessEmail: string;
            businessPhone: string | null;
            businessAddress: string | null;
            planId: string;
            planStartDate: Date;
            planValidityDays: number;
            planExpiryDate: Date;
            autoRenew: boolean;
            whatsappBusinessApiToken: string | null;
            whatsappPhoneNumberId: string | null;
            whatsappBusinessAccountId: string | null;
            whatsappVerifyToken: string | null;
            contactsCount: number;
            templatesCount: number;
            campaignsThisMonth: number;
            messagesThisMonth: number;
            lastUsageResetAt: Date;
            isSuspended: boolean;
            suspensionReason: string | null;
        }) | null;
    } & {
        id: string;
        email: string;
        emailVerificationToken: string | null;
        resetPasswordToken: string | null;
        password: string;
        role: import(".prisma/client").$Enums.UserRole;
        clientId: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string | null;
        isEmailVerified: boolean;
        emailVerificationExpiry: Date | null;
        resetPasswordExpiry: Date | null;
        isActive: boolean;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
export {};
