"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactStatus = exports.MessageStatus = exports.CampaignStatus = exports.TemplateStatus = exports.TemplateCategory = exports.PlanType = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "SUPER_ADMIN";
    UserRole["CLIENT_ADMIN"] = "CLIENT_ADMIN";
    UserRole["OPERATOR"] = "OPERATOR";
})(UserRole || (exports.UserRole = UserRole = {}));
var PlanType;
(function (PlanType) {
    PlanType["FREE"] = "FREE";
    PlanType["BASIC"] = "BASIC";
    PlanType["PREMIUM"] = "PREMIUM";
    PlanType["ENTERPRISE"] = "ENTERPRISE";
})(PlanType || (exports.PlanType = PlanType = {}));
var TemplateCategory;
(function (TemplateCategory) {
    TemplateCategory["MARKETING"] = "MARKETING";
    TemplateCategory["UTILITY"] = "UTILITY";
    TemplateCategory["AUTHENTICATION"] = "AUTHENTICATION";
})(TemplateCategory || (exports.TemplateCategory = TemplateCategory = {}));
var TemplateStatus;
(function (TemplateStatus) {
    TemplateStatus["PENDING"] = "PENDING";
    TemplateStatus["APPROVED"] = "APPROVED";
    TemplateStatus["REJECTED"] = "REJECTED";
})(TemplateStatus || (exports.TemplateStatus = TemplateStatus = {}));
var CampaignStatus;
(function (CampaignStatus) {
    CampaignStatus["PENDING"] = "PENDING";
    CampaignStatus["DRAFT"] = "DRAFT";
    CampaignStatus["SCHEDULED"] = "SCHEDULED";
    CampaignStatus["IN_PROGRESS"] = "IN_PROGRESS";
    CampaignStatus["PAUSED"] = "PAUSED";
    CampaignStatus["COMPLETED"] = "COMPLETED";
    CampaignStatus["FAILED"] = "FAILED";
    CampaignStatus["CANCELLED"] = "CANCELLED";
})(CampaignStatus || (exports.CampaignStatus = CampaignStatus = {}));
var MessageStatus;
(function (MessageStatus) {
    MessageStatus["PENDING"] = "PENDING";
    MessageStatus["QUEUED"] = "QUEUED";
    MessageStatus["SENT"] = "SENT";
    MessageStatus["DELIVERED"] = "DELIVERED";
    MessageStatus["READ"] = "READ";
    MessageStatus["FAILED"] = "FAILED";
})(MessageStatus || (exports.MessageStatus = MessageStatus = {}));
var ContactStatus;
(function (ContactStatus) {
    ContactStatus["ACTIVE"] = "ACTIVE";
    ContactStatus["OPTED_OUT"] = "OPTED_OUT";
    ContactStatus["BLOCKED"] = "BLOCKED";
})(ContactStatus || (exports.ContactStatus = ContactStatus = {}));
//# sourceMappingURL=index.js.map