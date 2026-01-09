import { Controller, Post, Get, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { WebhooksService } from './webhooks.service';
import { Public } from '../../common/decorators/auth.decorator';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Get('whatsapp')
  @Public()
  @ApiOperation({ summary: 'Verify WhatsApp webhook (GET request from WhatsApp)' })
  @ApiResponse({ status: 200, description: 'Webhook verified' })
  @ApiResponse({ status: 403, description: 'Verification failed' })
  @ApiQuery({ name: 'hub.mode', required: true })
  @ApiQuery({ name: 'hub.verify_token', required: true })
  @ApiQuery({ name: 'hub.challenge', required: true })
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const result = this.webhooksService.verifyWebhook(mode, token, challenge);
    
    if (result) {
      return result;
    }
    
    throw new Error('Verification failed');
  }

  @Post('whatsapp')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receive WhatsApp webhook events (message status updates)' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  handleWebhook(@Body() payload: any) {
    // Process webhook asynchronously
    this.webhooksService.handleWhatsAppWebhook(payload);
    
    // Return 200 immediately to WhatsApp
    return { success: true };
  }
}
