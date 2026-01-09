import { WebhooksService } from './webhooks.service';
export declare class WebhooksController {
    private readonly webhooksService;
    constructor(webhooksService: WebhooksService);
    verifyWebhook(mode: string, token: string, challenge: string): string;
    handleWebhook(payload: any): {
        success: boolean;
    };
}
