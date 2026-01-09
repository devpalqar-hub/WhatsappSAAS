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
exports.TemplatesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const templates_service_1 = require("./templates.service");
const auth_decorator_1 = require("../../common/decorators/auth.decorator");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const enums_1 = require("../../common/enums");
const dto_1 = require("./dto");
let TemplatesController = class TemplatesController {
    templatesService;
    constructor(templatesService) {
        this.templatesService = templatesService;
    }
    create(clientId, createTemplateDto) {
        return this.templatesService.create(clientId, createTemplateDto);
    }
    findAll(clientId, page, limit, category, status, search) {
        return this.templatesService.findAll(clientId, {
            page: page ? +page : undefined,
            limit: limit ? +limit : undefined,
            category,
            status,
            search,
        });
    }
    findOne(id, clientId) {
        return this.templatesService.findOne(id, clientId);
    }
    update(id, clientId, updateTemplateDto) {
        return this.templatesService.update(id, clientId, updateTemplateDto);
    }
    async delete(id, clientId) {
        await this.templatesService.delete(id, clientId);
    }
    submitForVerification(id, clientId) {
        return this.templatesService.submitForVerification(id, clientId);
    }
    approveTemplate(id, approveDto) {
        return this.templatesService.approveTemplate(id, approveDto.whatsappTemplateId);
    }
    rejectTemplate(id, rejectDto) {
        return this.templatesService.rejectTemplate(id, rejectDto.reason);
    }
    checkStatus(id, clientId) {
        return this.templatesService.checkTemplateStatus(id, clientId);
    }
};
exports.TemplatesController = TemplatesController;
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Create new template' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Template created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input or limit reached' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.CreateTemplateDto]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get all templates for client' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Templates retrieved successfully' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'category', required: false, enum: enums_1.TemplateCategory }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: enums_1.TemplateStatus }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('category')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, String, String, String]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get template by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Template not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Update template' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template updated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot update approved template' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Template not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, dto_1.UpdateTemplateDto]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete template' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Template deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Template is used in campaigns' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Template not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TemplatesController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Submit template for WhatsApp verification' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template submitted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid status or missing credentials' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "submitForVerification", null);
__decorate([
    (0, common_1.Post)(':id/approve'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Approve template' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template approved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Template not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.ApproveTemplateDto]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "approveTemplate", null);
__decorate([
    (0, common_1.Post)(':id/reject'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Reject template' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Template rejected successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Template not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.RejectTemplateDto]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "rejectTemplate", null);
__decorate([
    (0, common_1.Get)(':id/status'),
    (0, auth_decorator_1.Roles)(enums_1.UserRole.CLIENT_ADMIN, enums_1.UserRole.OPERATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Check template status from WhatsApp' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Status retrieved successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Template not submitted yet' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TemplatesController.prototype, "checkStatus", null);
exports.TemplatesController = TemplatesController = __decorate([
    (0, swagger_1.ApiTags)('Templates'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('templates'),
    __metadata("design:paramtypes", [templates_service_1.TemplatesService])
], TemplatesController);
//# sourceMappingURL=templates.controller.js.map