import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private readonly configService;
    private transporter;
    private readonly logger;
    constructor(configService: ConfigService);
    sendOTP(email: string, otp: string): Promise<void>;
    sendWelcomeEmail(email: string, firstName: string): Promise<void>;
    sendPasswordResetEmail(email: string, resetToken: string): Promise<void>;
}
