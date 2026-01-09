import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
export declare class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly configService;
    server: Server;
    private readonly logger;
    private clientRooms;
    constructor(jwtService: JwtService, configService: ConfigService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleSubscribeCampaign(client: Socket, data: {
        campaignId: string;
    }): {
        success: boolean;
        room: string;
    };
    handleUnsubscribeCampaign(client: Socket, data: {
        campaignId: string;
    }): {
        success: boolean;
    };
    emitMessageStatus(clientId: string, data: any): void;
    emitCampaignUpdate(clientId: string, data: any): void;
    emitTemplateStatusUpdate(clientId: string, data: {
        templateId: string;
        status: string;
        rejectionReason?: string;
    }): void;
    emitPlanExpiry(clientId: string, data: {
        daysRemaining: number;
        message: string;
    }): void;
}
