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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const messages_service_1 = require("./messages.service");
const auth_decorator_1 = require("../../common/decorators/auth.decorator");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const enums_1 = require("../../common/enums");
let MessagesController = class MessagesController {
    messagesService;
    constructor(messagesService) {
        this.messagesService = messagesService;
    }
    findAll(clientId, page, limit, campaignId, status, phoneNumber, startDate, endDate) {
        return this.messagesService.findAll(clientId, {
            page: page ? +page : undefined,
            limit: limit ? +limit : undefined,
            campaignId,
            status,
            phoneNumber,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
    }
    getStatistics(clientId, campaignId, startDate, endDate) {
        return this.messagesService.getStatistics(clientId, {
            campaignId,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
    }
    getFailedMessages(clientId, page, limit, campaignId) {
        return this.messagesService.getFailedMessages(clientId, {
            page: page ? +page : undefined,
            limit: limit ? +limit : undefined,
            campaignId,
        });
    }
    findOne(id, clientId) {
        return this.messagesService.findOne(id, clientId);
    }
    retryMessage(id, clientId) {
        return this.messagesService.retryMessage(id, clientId);
    }
    retryFailedMessages(campaignId, clientId) {
        return this.messagesService.retryFailedMessages(clientId, campaignId);
    }
    async delete(id, clientId) {
        await this.messagesService.delete(id, clientId);
    }
};
exports.MessagesController = MessagesController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get all messages for client' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Messages retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'campaignId', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: enums_1.MessageStatus }),
    (0, swagger_1.ApiQuery)({ name: 'phoneNumber', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('campaignId')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, common_1.Query)('phoneNumber')),
    __param(6, (0, common_1.Query)('startDate')),
    __param(7, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get message statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Statistics retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'campaignId', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('campaignId')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('failed'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get all failed messages' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Failed messages retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'campaignId', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "getFailedMessages", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get message by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Message retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Message not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/retry'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Retry failed message' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Message retried successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Only failed messages can be retried' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "retryMessage", null);
__decorate([
    (0, common_1.Post)('campaigns/:campaignId/retry-failed'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Retry all failed messages in a campaign' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Failed messages retry initiated' }),
    __param(0, (0, common_1.Param)('campaignId')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "retryFailedMessages", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete message (failed or pending only)' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Message deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Only failed/pending messages can be deleted' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MessagesController.prototype, "delete", null);
exports.MessagesController = MessagesController = __decorate([
    (0, swagger_1.ApiTags)('Messages'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('messages'),
    __metadata("design:paramtypes", [messages_service_1.MessagesService])
], MessagesController);
//# sourceMappingURL=messages.controller.js.map