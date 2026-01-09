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
exports.ContactListsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contact_lists_service_1 = require("./contact-lists.service");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const plan_validity_guard_1 = require("../../common/guards/plan-validity.guard");
const create_contact_list_dto_1 = require("./dto/create-contact-list.dto");
const update_contact_list_dto_1 = require("./dto/update-contact-list.dto");
let ContactListsController = class ContactListsController {
    contactListsService;
    constructor(contactListsService) {
        this.contactListsService = contactListsService;
    }
    async create(clientId, createDto) {
        return this.contactListsService.create(clientId, createDto);
    }
    async findAll(clientId, page, limit) {
        return this.contactListsService.findAll(clientId, page, limit);
    }
    async findOne(id, clientId) {
        return this.contactListsService.findOne(id, clientId);
    }
    async getStats(id, clientId) {
        return this.contactListsService.getStats(id, clientId);
    }
    async update(id, clientId, updateDto) {
        return this.contactListsService.update(id, clientId, updateDto);
    }
    async delete(id, clientId) {
        return this.contactListsService.delete(id, clientId);
    }
};
exports.ContactListsController = ContactListsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new contact list' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_contact_list_dto_1.CreateContactListDto]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all contact lists' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contact list by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contact list statistics' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update contact list' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_contact_list_dto_1.UpdateContactListDto]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete contact list' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactListsController.prototype, "delete", null);
exports.ContactListsController = ContactListsController = __decorate([
    (0, swagger_1.ApiTags)('Contact Lists'),
    (0, common_1.Controller)('contact-lists'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(plan_validity_guard_1.PlanValidityGuard),
    __metadata("design:paramtypes", [contact_lists_service_1.ContactListsService])
], ContactListsController);
//# sourceMappingURL=contact-lists.controller.js.map