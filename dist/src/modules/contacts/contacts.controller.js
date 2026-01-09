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
exports.ContactsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contacts_service_1 = require("./contacts.service");
const user_decorator_1 = require("../../common/decorators/user.decorator");
const plan_validity_guard_1 = require("../../common/guards/plan-validity.guard");
const create_contact_dto_1 = require("./dto/create-contact.dto");
const update_contact_dto_1 = require("./dto/update-contact.dto");
const bulk_create_contact_dto_1 = require("./dto/bulk-create-contact.dto");
const enums_1 = require("../../common/enums");
let ContactsController = class ContactsController {
    contactsService;
    constructor(contactsService) {
        this.contactsService = contactsService;
    }
    async create(clientId, createDto) {
        return this.contactsService.create(clientId, createDto);
    }
    async bulkCreate(clientId, contactListId, bulkDto) {
        return this.contactsService.bulkCreate(clientId, contactListId, bulkDto.contacts);
    }
    async findAll(clientId, contactListId, page, limit, status, search) {
        return this.contactsService.findAll(clientId, contactListId, {
            page,
            limit,
            status,
            search,
        });
    }
    async findOne(id, clientId) {
        return this.contactsService.findOne(id, clientId);
    }
    async update(id, clientId, updateDto) {
        return this.contactsService.update(id, clientId, updateDto);
    }
    async delete(id, clientId) {
        return this.contactsService.delete(id, clientId);
    }
    async optOut(id, clientId) {
        return this.contactsService.optOut(id, clientId);
    }
    async optIn(id, clientId) {
        return this.contactsService.optIn(id, clientId);
    }
};
exports.ContactsController = ContactsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new contact' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_contact_dto_1.CreateContactDto]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('bulk/:contactListId'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk create contacts' }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Param)('contactListId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, bulk_create_contact_dto_1.BulkCreateContactDto]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "bulkCreate", null);
__decorate([
    (0, common_1.Get)('list/:contactListId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all contacts in a list' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: enums_1.ContactStatus }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(1, (0, common_1.Param)('contactListId')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contact by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update contact' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_contact_dto_1.UpdateContactDto]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete contact' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':id/opt-out'),
    (0, swagger_1.ApiOperation)({ summary: 'Opt-out contact from communications' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "optOut", null);
__decorate([
    (0, common_1.Post)(':id/opt-in'),
    (0, swagger_1.ApiOperation)({ summary: 'Opt-in contact for communications' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, user_decorator_1.CurrentUser)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "optIn", null);
exports.ContactsController = ContactsController = __decorate([
    (0, swagger_1.ApiTags)('Contacts'),
    (0, common_1.Controller)('contacts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(plan_validity_guard_1.PlanValidityGuard),
    __metadata("design:paramtypes", [contacts_service_1.ContactsService])
], ContactsController);
//# sourceMappingURL=contacts.controller.js.map