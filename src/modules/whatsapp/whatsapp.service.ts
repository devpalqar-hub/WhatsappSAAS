import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly baseUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.baseUrl = this.configService.get<string>('WHATSAPP_API_URL') || 'https://graph.facebook.com/v18.0';
  }

  async sendTemplateMessage(params: {
    accessToken: string;
    phoneNumberId: string;
    to: string;
    templateName: string;
    languageCode: string;
    components?: any[];
  }) {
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

      const response = await firstValueFrom(
        this.httpService.post(url, payload, {
          headers: {
            'Authorization': `Bearer ${params.accessToken}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      this.logger.log(`Message sent to ${params.to}: ${response.data?.messages?.[0]?.id}`);

      return {
        success: true,
        messageId: response.data?.messages?.[0]?.id,
        data: response.data,
      };
    } catch (error) {
      this.logger.error(`Failed to send message to ${params.to}`, error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.error || error.message,
        errorCode: error.response?.data?.error?.code,
      };
    }
  }

  async sendTextMessage(params: {
    accessToken: string;
    phoneNumberId: string;
    to: string;
    text: string;
  }) {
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

      const response = await firstValueFrom(
        this.httpService.post(url, payload, {
          headers: {
            'Authorization': `Bearer ${params.accessToken}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      this.logger.log(`Text message sent to ${params.to}`);

      return {
        success: true,
        messageId: response.data?.messages?.[0]?.id,
        data: response.data,
      };
    } catch (error) {
      this.logger.error(`Failed to send text message to ${params.to}`, error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async createTemplate(params: {
    accessToken: string;
    businessAccountId: string;
    name: string;
    category: string;
    language: string;
    components: any[];
  }) {
    try {
      const url = `${this.baseUrl}/${params.businessAccountId}/message_templates`;

      const payload = {
        name: params.name,
        category: params.category.toLowerCase(),
        language: params.language,
        components: params.components,
      };

      const response = await firstValueFrom(
        this.httpService.post(url, payload, {
          headers: {
            'Authorization': `Bearer ${params.accessToken}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      this.logger.log(`Template created: ${params.name}`);

      return {
        success: true,
        templateId: response.data?.id,
        data: response.data,
      };
    } catch (error) {
      this.logger.error(`Failed to create template: ${params.name}`, error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async getTemplateStatus(params: {
    accessToken: string;
    businessAccountId: string;
    templateName: string;
  }) {
    try {
      const url = `${this.baseUrl}/${params.businessAccountId}/message_templates`;

      const response = await firstValueFrom(
        this.httpService.get(url, {
          headers: {
            'Authorization': `Bearer ${params.accessToken}`,
          },
          params: {
            name: params.templateName,
          },
        }),
      );

      const templates = response.data?.data || [];
      const template = templates.find((t: any) => t.name === params.templateName);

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
    } catch (error) {
      this.logger.error(`Failed to get template status: ${params.templateName}`, error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async uploadMedia(params: {
    accessToken: string;
    phoneNumberId: string;
    file: Buffer;
    type: string;
  }) {
    try {
      const url = `${this.baseUrl}/${params.phoneNumberId}/media`;

      const formData = new FormData();
      const blob = new Blob([params.file as any]);
      formData.append('file', blob);
      formData.append('type', params.type);
      formData.append('messaging_product', 'whatsapp');

      const response = await firstValueFrom(
        this.httpService.post(url, formData, {
          headers: {
            'Authorization': `Bearer ${params.accessToken}`,
          },
        }),
      );

      this.logger.log(`Media uploaded: ${response.data?.id}`);

      return {
        success: true,
        mediaId: response.data?.id,
        data: response.data,
      };
    } catch (error) {
      this.logger.error('Failed to upload media', error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  buildTemplateComponents(template: {
    headerType?: string;
    headerContent?: string;
    bodyText: string;
    footerText?: string;
    buttons?: any;
    variables?: any;
  }) {
    const components: any[] = [];

    // Header component
    if (template.headerType && template.headerContent) {
      if (template.headerType === 'TEXT') {
        components.push({
          type: 'HEADER',
          format: 'TEXT',
          text: template.headerContent,
        });
      } else if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(template.headerType)) {
        components.push({
          type: 'HEADER',
          format: template.headerType,
          example: {
            header_handle: [template.headerContent],
          },
        });
      }
    }

    // Body component
    const bodyComponent: any = {
      type: 'BODY',
      text: template.bodyText,
    };

    if (template.variables && template.variables.length > 0) {
      bodyComponent.example = {
        body_text: [template.variables.map((v: any) => v.example)],
      };
    }

    components.push(bodyComponent);

    // Footer component
    if (template.footerText) {
      components.push({
        type: 'FOOTER',
        text: template.footerText,
      });
    }

    // Buttons component
    if (template.buttons && template.buttons.length > 0) {
      components.push({
        type: 'BUTTONS',
        buttons: template.buttons,
      });
    }

    return components;
  }
}
