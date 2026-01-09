import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly emailService;
    private readonly redisService;
    private readonly configService;
    private readonly logger;
    constructor(prisma: PrismaService, jwtService: JwtService, emailService: EmailService, redisService: RedisService, configService: ConfigService);
    register(dto: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        businessName?: string;
        planId?: string;
    }): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            firstName: string;
            lastName: string;
            isEmailVerified: boolean;
        };
    }>;
    verifyEmail(email: string, otp: string): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            firstName: string;
            lastName: string;
            isEmailVerified: boolean;
        };
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.UserRole;
            clientId: string | null;
            client: {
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
            } | null;
        };
    }>;
    resendOTP(email: string): Promise<{
        message: string;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
    }>;
    validateUser(payload: any): Promise<{
        client: {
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
        } | null;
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
    private generateOTP;
}
