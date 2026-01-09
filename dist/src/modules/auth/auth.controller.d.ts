import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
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
    verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<{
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
    resendOTP(resendOtpDto: ResendOtpDto): Promise<{
        message: string;
    }>;
    login(loginDto: LoginDto): Promise<{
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
    refresh(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
    getProfile(user: any): Promise<any>;
}
