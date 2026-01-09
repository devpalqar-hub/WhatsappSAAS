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
var WhatsappService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let WhatsappService = WhatsappService_1 = class WhatsappService {
    configService;
    httpService;
    logger = new common_1.Logger(WhatsappService_1.name);
    baseUrl;
    constructor(configService, httpService) {
        this.configService = configService;
        this.httpService = httpService;
        this.baseUrl = this.configService.get('WHATSAPP_API_URL') || 'https://graph.facebook.com/v18.0';
    }
    async sendTemplateMessage(params) {
        try {
            const url = `${this.baseUrl}/${params.phoneNumberId}/messages`;
            const payload = {
                messaging_product: 'whatsapp',
                to: params.to,
                type: 'template',
                template: {
                    name: params.templateName,
                    language: {
                        code: params.languageCode,
                    },
                    components: params.components || [],
                },
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, payload, {
                headers: {
                    'Authorization': `Bearer ${params.accessToken}`,
                    'Content-Type': 'application/json',
                },
            }));
            this.logger.log(`Message sent to ${params.to}: ${response.data?.messages?.[0]?.id}`);
            return {
                success: true,
                messageId: response.data?.messages?.[0]?.id,
                data: response.data,
            };
        }
        catch (error) {
            this.logger.error(`Failed to send message to ${params.to}`, error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.error || error.message,
                errorCode: error.response?.data?.error?.code,
            };
        }
    }
    async sendTextMessage(params) {
        try {
            const url = `${this.baseUrl}/${params.phoneNumberId}/messages`;
            const payload = {
                messaging_product: 'whatsapp',
                to: params.to,
                type: 'text',
                text: {
                    body: params.text,
                },
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, payload, {
                headers: {
                    'Authorization': `Bearer ${params.accessToken}`,
                    'Content-Type': 'application/json',
                },
            }));
            this.logger.log(`Text message sent to ${params.to}`);
            return {
                success: true,
                messageId: response.data?.messages?.[0]?.id,
                data: response.data,
            };
        }
        catch (error) {
            this.logger.error(`Failed to send text message to ${params.to}`, error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.error || error.message,
            };
        }
    }
    async createTemplate(params) {
        try {
            const url = `${this.baseUrl}/${params.businessAccountId}/message_templates`;
            const payload = {
                name: params.name,
                category: params.category.toLowerCase(),
                language: params.language,
                components: params.components,
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, payload, {
                headers: {
                    'Authorization': `Bearer ${params.accessToken}`,
                    'Content-Type': 'application/json',
                },
            }));
            this.logger.log(`Template created: ${params.name}`);
            return {
                success: true,
                templateId: response.data?.id,
                data: response.data,
            };
        }
        catch (error) {
            this.logger.error(`Failed to create template: ${params.name}`, error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.error || error.message,
            };
        }
    }
    async getTemplateStatus(params) {
        try {
            const url = `${this.baseUrl}/${params.businessAccountId}/message_templates`;
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(url, {
                headers: {
                    'Authorization': `Bearer ${params.accessToken}`,
                },
                params: {
                    name: params.templateName,
                },
            }));
            const templates = response.data?.data || [];
            const template = templates.find((t) => t.name === params.templateName);
            if (!template) {
                return {
                    success: false,
                    error: 'Template not found',
                };
            }
            return {
                success: true,
                status: template.status,
                data: template,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get template status: ${params.templateName}`, error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.error || error.message,
            };
        }
    }
    async uploadMedia(params) {
        try {
            const url = `${this.baseUrl}/${params.phoneNumberId}/media`;
            const formData = new FormData();
            const blob = new Blob([params.file]);
            formData.append('file', blob);
            formData.append('type', params.type);
            formData.append('messaging_product', 'whatsapp');
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, formData, {
                headers: {
                    'Authorization': `Bearer ${params.accessToken}`,
                },
            }));
            this.logger.log(`Media uploaded: ${response.data?.id}`);
            return {
                success: true,
                mediaId: response.data?.id,
                data: response.data,
            };
        }
        catch (error) {
            this.logger.error('Failed to upload media', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.error || error.message,
            };
        }
    }
    buildTemplateComponents(template) {
        const components = [];
        if (template.headerType && template.headerContent) {
            if (template.headerType === 'TEXT') {
                components.push({
                    type: 'HEADER',
                    format: 'TEXT',
                    text: template.headerContent,
                });
            }
            else if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(template.headerType)) {
                components.push({
                    type: 'HEADER',
                    format: template.headerType,
                    example: {
                        header_handle: [template.headerContent],
                    },
                });
            }
        }
        const bodyComponent = {
            type: 'BODY',
            text: template.bodyText,
        };
        if (template.variables && template.variables.length > 0) {
            bodyComponent.example = {
                body_text: [template.variables.map((v) => v.example)],
            };
        }
        components.push(bodyComponent);
        if (template.footerText) {
            components.push({
                type: 'FOOTER',
                text: template.footerText,
            });
        }
        if (template.buttons && template.buttons.length > 0) {
            components.push({
                type: 'BUTTONS',
                buttons: template.buttons,
            });
        }
        return components;
    }
};
exports.WhatsappService = WhatsappService;
exports.WhatsappService = WhatsappService = WhatsappService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        axios_1.HttpService])
], WhatsappService);
//# sourceMappingURL=whatsapp.service.js.map