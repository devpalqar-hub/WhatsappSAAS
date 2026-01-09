import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
export declare class WhatsappService {
    private readonly configService;
    private readonly httpService;
    private readonly logger;
    private readonly baseUrl;
    constructor(configService: ConfigService, httpService: HttpService);
    sendTemplateMessage(params: {
        accessToken: string;
        phoneNumberId: string;
        to: string;
        templateName: string;
        languageCode: string;
        components?: any[];
    }): Promise<{
        success: boolean;
        messageId: any;
        data: any;
        error?: undefined;
        errorCode?: undefined;
    } | {
        success: boolean;
        error: any;
        errorCode: any;
        messageId?: undefined;
        data?: undefined;
    }>;
    sendTextMessage(params: {
        accessToken: string;
        phoneNumberId: string;
        to: string;
        text: string;
    }): Promise<{
        success: boolean;
        messageId: any;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        messageId?: undefined;
        data?: undefined;
    }>;
    createTemplate(params: {
        accessToken: string;
        businessAccountId: string;
        name: string;
        category: string;
        language: string;
        components: any[];
    }): Promise<{
        success: boolean;
        templateId: any;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        templateId?: undefined;
        data?: undefined;
    }>;
    getTemplateStatus(params: {
        accessToken: string;
        businessAccountId: string;
        templateName: string;
    }): Promise<{
        success: boolean;
        status: any;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        status?: undefined;
        data?: undefined;
    }>;
    uploadMedia(params: {
        accessToken: string;
        phoneNumberId: string;
        file: Buffer;
        type: string;
    }): Promise<{
        success: boolean;
        mediaId: any;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        mediaId?: undefined;
        data?: undefined;
    }>;
    buildTemplateComponents(template: {
        headerType?: string;
        headerContent?: string;
        bodyText: string;
        footerText?: string;
        buttons?: any;
        variables?: any;
    }): any[];
}
