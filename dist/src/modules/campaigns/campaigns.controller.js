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
exports.CampaignsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const campaigns_service_1 = require("./campaigns.service");
const auth_decorator_1 = require("../../common/decorators/auth.decorator");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const enums_1 = require("../../common/enums");
const dto_1 = require("./dto");
let CampaignsController = class CampaignsController {
    campaignsService;
    constructor(campaignsService) {
        this.campaignsService = campaignsService;
    }
    create(clientId, createCampaignDto) {
        return this.campaignsService.create(clientId, createCampaignDto);
    }
    findAll(clientId, page, limit, status, search) {
        return this.campaignsService.findAll(clientId, {
            page: page ? +page : undefined,
            limit: limit ? +limit : undefined,
            status,
            search,
        });
    }
    findOne(id, clientId) {
        return this.campaignsService.findOne(id, clientId);
    }
    update(id, clientId, updateCampaignDto) {
        return this.campaignsService.update(id, clientId, updateCampaignDto);
    }
    async delete(id, clientId) {
        await this.campaignsService.delete(id, clientId);
    }
    startCampaign(id, clientId) {
        return this.campaignsService.startCampaign(id, clientId);
    }
    pauseCampaign(id, clientId) {
        return this.campaignsService.pauseCampaign(id, clientId);
    }
    resumeCampaign(id, clientId) {
        return this.campaignsService.resumeCampaign(id, clientId);
    }
    getStats(id, clientId) {
        return this.campaignsService.getStats(id, clientId);
    }
};
exports.CampaignsController = CampaignsController;
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Create new campaign' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Campaign created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input or template not approved' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.CreateCampaignDto]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get all campaigns for client' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaigns retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: enums_1.CampaignStatus }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get campaign by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Campaign not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Update campaign' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot update campaign in progress' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Campaign not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, dto_1.UpdateCampaignDto]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete campaign' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Campaign deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot delete campaign in progress' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Campaign not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CampaignsController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':id/start'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Start campaign execution' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign started successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Campaign cannot be started' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "startCampaign", null);
__decorate([
    (0, common_1.Post)(':id/pause'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Pause campaign execution' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign paused successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Only in-progress campaigns can be paused' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "pauseCampaign", null);
__decorate([
    (0, common_1.Post)(':id/resume'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Resume paused campaign' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign resumed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Only paused campaigns can be resumed' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "resumeCampaign", null);
__decorate([
    (0, common_1.Get)(':id/stats'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get campaign statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign statistics retrieved successfully' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CampaignsController.prototype, "getStats", null);
exports.CampaignsController = CampaignsController = __decorate([
    (0, swagger_1.ApiTags)('Campaigns'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('campaigns'),
    __metadata("design:paramtypes", [campaigns_service_1.CampaignsService])
], CampaignsController);
//# sourceMappingURL=campaigns.controller.js.map