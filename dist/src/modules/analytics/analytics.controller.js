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
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const analytics_service_1 = require("./analytics.service");
const auth_decorator_1 = require("../../common/decorators/auth.decorator");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const enums_1 = require("../../common/enums");
let AnalyticsController = class AnalyticsController {
    analyticsService;
    constructor(analyticsService) {
        this.analyticsService = analyticsService;
    }
    getDashboard(clientId) {
        return this.analyticsService.getDashboard(clientId);
    }
    getCampaignAnalytics(clientId, startDate, endDate) {
        return this.analyticsService.getCampaignAnalytics(clientId, {
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
    }
    getTemplateAnalytics(clientId) {
        return this.analyticsService.getTemplateAnalytics(clientId);
    }
    getContactAnalytics(clientId) {
        return this.analyticsService.getContactAnalytics(clientId);
    }
    getMessageTrends(clientId, startDate, endDate, groupBy) {
        return this.analyticsService.getMessageTrends(clientId, {
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            groupBy,
        });
    }
};
exports.AnalyticsController = AnalyticsController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard overview analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard data retrieved successfully' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('campaigns'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get campaign analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign analytics retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getCampaignAnalytics", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get template usage analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template analytics retrieved successfully' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getTemplateAnalytics", null);
__decorate([
    (0, common_1.Get)('contacts'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get contact analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contact analytics retrieved successfully' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getContactAnalytics", null);
__decorate([
    (0, common_1.Get)('trends'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get message trends over time' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Message trends retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'groupBy', required: false, enum: ['day', 'week', 'month'] }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __param(3, (0, common_1.Query)('groupBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getMessageTrends", null);
exports.AnalyticsController = AnalyticsController = __decorate([
    (0, swagger_1.ApiTags)('Analytics'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('analytics'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService])
], AnalyticsController);
//# sourceMappingURL=analytics.controller.js.map