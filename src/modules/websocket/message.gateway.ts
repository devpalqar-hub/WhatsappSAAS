import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/messages',
})
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessageGateway.name);
  private clientRooms = new Map<string, string>(); // socketId -> clientId

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        this.logger.warn(`Client ${client.id} disconnected: No token provided`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      if (!payload.clientId) {
        this.logger.warn(`Client ${client.id} disconnected: No clientId in token`);
        client.disconnect();
        return;
      }

      // Join client-specific room
      const room = `client:${payload.clientId}`;
      client.join(room);
      this.clientRooms.set(client.id, payload.clientId);

      this.logger.log(`Client ${client.id} connected to room ${room}`);

      client.emit('connected', {
        message: 'Connected to message updates',
        clientId: payload.clientId,
      });
    } catch (error) {
      this.logger.error(`Connection error for client ${client.id}`, error.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const clientId = this.clientRooms.get(client.id);
    if (clientId) {
      this.logger.log(`Client ${client.id} disconnected from client:${clientId}`);
      this.clientRooms.delete(client.id);
    }
  }

  @SubscribeMessage('subscribe-campaign')
  handleSubscribeCampaign(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { campaignId: string },
  ) {
    const room = `campaign:${data.campaignId}`;
    client.join(room);
    this.logger.log(`Client ${client.id} subscribed to ${room}`);
    return { success: true, room };
  }

  @SubscribeMessage('unsubscribe-campaign')
  handleUnsubscribeCampaign(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { campaignId: string },
  ) {
    const room = `campaign:${data.campaignId}`;
    client.leave(room);
    this.logger.log(`Client ${client.id} unsubscribed from ${room}`);
    return { success: true };
  }

  // Server-side methods to emit events

  emitMessageStatus(clientId: string, data: any) {
    this.server.to(`client:${clientId}`).emit('message:status', data);
    if (data.campaignId) {
      this.server.to(`campaign:${data.campaignId}`).emit('message:status', data);
    }
  }

  emitCampaignUpdate(clientId: string, data: any) {
    this.server.to(`client:${clientId}`).emit('campaign:update', data);
    if (data.campaignId) {
      this.server.to(`campaign:${data.campaignId}`).emit('campaign:update', data);
    }
  }

  emitTemplateStatusUpdate(clientId: string, data: {
    templateId: string;
    status: string;
    rejectionReason?: string;
  }) {
    this.server.to(`client:${clientId}`).emit('template:status', data);
  }

  emitPlanExpiry(clientId: string, data: {
    daysRemaining: number;
    message: string;
  }) {
    this.server.to(`client:${clientId}`).emit('plan:expiry', data);
  }
}
