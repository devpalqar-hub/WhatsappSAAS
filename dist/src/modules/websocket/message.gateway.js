"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var MessageGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
let MessageGateway = MessageGateway_1 = class MessageGateway {
    jwtService;
    configService;
    server;
    logger = new common_1.Logger(MessageGateway_1.name);
    clientRooms = new Map();
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
            if (!token) {
                this.logger.warn(`Client ${client.id} disconnected: No token provided`);
                client.disconnect();
                return;
            }
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET'),
            });
            if (!payload.clientId) {
                this.logger.warn(`Client ${client.id} disconnected: No clientId in token`);
                client.disconnect();
                return;
            }
            const room = `client:${payload.clientId}`;
            client.join(room);
            this.clientRooms.set(client.id, payload.clientId);
            this.logger.log(`Client ${client.id} connected to room ${room}`);
            client.emit('connected', {
                message: 'Connected to message updates',
                clientId: payload.clientId,
            });
        }
        catch (error) {
            this.logger.error(`Connection error for client ${client.id}`, error.message);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        const clientId = this.clientRooms.get(client.id);
        if (clientId) {
            this.logger.log(`Client ${client.id} disconnected from client:${clientId}`);
            this.clientRooms.delete(client.id);
        }
    }
    handleSubscribeCampaign(client, data) {
        const room = `campaign:${data.campaignId}`;
        client.join(room);
        this.logger.log(`Client ${client.id} subscribed to ${room}`);
        return { success: true, room };
    }
    handleUnsubscribeCampaign(client, data) {
        const room = `campaign:${data.campaignId}`;
        client.leave(room);
        this.logger.log(`Client ${client.id} unsubscribed from ${room}`);
        return { success: true };
    }
    emitMessageStatus(clientId, data) {
        this.server.to(`client:${clientId}`).emit('message:status', data);
        if (data.campaignId) {
            this.server.to(`campaign:${data.campaignId}`).emit('message:status', data);
        }
    }
    emitCampaignUpdate(clientId, data) {
        this.server.to(`client:${clientId}`).emit('campaign:update', data);
        if (data.campaignId) {
            this.server.to(`campaign:${data.campaignId}`).emit('campaign:update', data);
        }
    }
    emitTemplateStatusUpdate(clientId, data) {
        this.server.to(`client:${clientId}`).emit('template:status', data);
    }
    emitPlanExpiry(clientId, data) {
        this.server.to(`client:${clientId}`).emit('plan:expiry', data);
    }
};
exports.MessageGateway = MessageGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], MessageGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe-campaign'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessageGateway.prototype, "handleSubscribeCampaign", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unsubscribe-campaign'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessageGateway.prototype, "handleUnsubscribeCampaign", null);
exports.MessageGateway = MessageGateway = MessageGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            credentials: true,
        },
        namespace: '/messages',
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], MessageGateway);
//# sourceMappingURL=message.gateway.js.map