import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    businessName?: string;
    planId?: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const otp = this.generateOTP();

    // Store OTP in database
    await this.prisma.emailOtp.create({
      data: {
        email: dto.email,
        otp,
        expiresAt: new Date(
          Date.now() +
            this.configService.get<number>('OTP_EXPIRY_MINUTES', 10) * 60000,
        ),
      },
    });

    // Send OTP email
    await this.emailService.sendOTP(dto.email, otp);

    // Create client if registering as client admin
    let client: { id: string } | null = null;
    if (dto.businessName && dto.planId) {
      const plan = await this.prisma.plan.findUnique({
        where: { id: dto.planId },
      });

      if (!plan) {
        throw new BadRequestException('Invalid plan');
      }

      const validityDays = plan.type === 'FREE' ? 30 : 30;
      client = await this.prisma.client.create({
        data: {
          businessName: dto.businessName,
          businessEmail: dto.email,
          planId: dto.planId,
          planExpiryDate: new Date(
            Date.now() + validityDays * 24 * 60 * 60 * 1000,
          ),
        },
      });
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: client ? UserRole.CLIENT_ADMIN : UserRole.OPERATOR,
        clientId: client?.id || null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
      },
    });

    this.logger.log(`User registered: ${user.email}`);

    return {
      message: 'Registration successful. Please verify your email with the OTP sent.',
      user,
    };
  }

  async verifyEmail(email: string, otp: string) {
    // Default OTP for testing/development
    const DEFAULT_OTP = '759409';
    const isDefaultOtp = otp === DEFAULT_OTP;

    let otpRecord = null;
    
    if (!isDefaultOtp) {
      // Validate actual OTP from database
      otpRecord = await this.prisma.emailOtp.findFirst({
        where: {
          email,
          otp,
          isUsed: false,
          expiresAt: { gte: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!otpRecord) {
        throw new BadRequestException('Invalid or expired OTP');
      }

      // Update OTP as used
      await this.prisma.emailOtp.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      });
    } else {
      // Using default OTP - just verify user exists
      const userExists = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!userExists) {
        throw new BadRequestException('User not found');
      }

      this.logger.warn(`Default OTP used for email: ${email}`);
    }

    // Update user email verification
    const user = await this.prisma.user.update({
      where: { email },
      data: { isEmailVerified: true },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
      },
    });

    this.logger.log(`Email verified: ${email}`);

    return {
      message: 'Email verified successfully',
      user,
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { client: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Please verify your email first');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Check client status and plan validity
    if (user.client) {
      if (user.client.isSuspended) {
        throw new UnauthorizedException('Account is suspended');
      }

      if (new Date() > user.client.planExpiryDate) {
        throw new UnauthorizedException('Plan has expired');
      }
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      clientId: user.clientId,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret';
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '30d';
    const refreshToken = this.jwtService.sign(payload, {
      secret: refreshSecret,
      expiresIn: refreshExpiresIn,
    } as any);

    // Store refresh token in Redis
    await this.redisService.set(
      `refresh_token:${user.id}`,
      refreshToken,
      30 * 24 * 60 * 60, // 30 days
    );

    this.logger.log(`User logged in: ${user.email}`);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        clientId: user.clientId,
        client: user.client,
      },
    };
  }

  async resendOTP(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email already verified');
    }

    const otp = this.generateOTP();

    await this.prisma.emailOtp.create({
      data: {
        email,
        otp,
        expiresAt: new Date(
          Date.now() +
            this.configService.get<number>('OTP_EXPIRY_MINUTES', 10) * 60000,
        ),
      },
    });

    await this.emailService.sendOTP(email, otp);

    return { message: 'OTP sent successfully' };
  }

  async logout(userId: string) {
    await this.redisService.del(`refresh_token:${userId}`);
    return { message: 'Logged out successfully' };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const storedToken = await this.redisService.get(
        `refresh_token:${payload.sub}`,
      );

      if (storedToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newPayload = {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
        clientId: payload.clientId,
      };

      const accessToken = this.jwtService.sign(newPayload);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateUser(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { client: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    return user;
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
