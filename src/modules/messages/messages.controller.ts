import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { UserRole, MessageStatus } from '../../common/enums';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get all messages for client' })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'campaignId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: MessageStatus })
  @ApiQuery({ name: 'phoneNumber', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  findAll(
    @CurrentUser('clientId') clientId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('campaignId') campaignId?: string,
    @Query('status') status?: MessageStatus,
    @Query('phoneNumber') phoneNumber?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.messagesService.findAll(clientId, {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      campaignId,
      status,
      phoneNumber,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('statistics')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get message statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @ApiQuery({ name: 'campaignId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  getStatistics(
    @CurrentUser('clientId') clientId: string,
    @Query('campaignId') campaignId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.messagesService.getStatistics(clientId, {
      campaignId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('failed')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get all failed messages' })
  @ApiResponse({ status: 200, description: 'Failed messages retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'campaignId', required: false, type: String })
  getFailedMessages(
    @CurrentUser('clientId') clientId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('campaignId') campaignId?: string,
  ) {
    return this.messagesService.getFailedMessages(clientId, {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      campaignId,
    });
  }

  @Get(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get message by ID' })
  @ApiResponse({ status: 200, description: 'Message retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  findOne(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.messagesService.findOne(id, clientId);
  }

  @Post(':id/retry')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Retry failed message' })
  @ApiResponse({ status: 200, description: 'Message retried successfully' })
  @ApiResponse({ status: 400, description: 'Only failed messages can be retried' })
  retryMessage(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.messagesService.retryMessage(id, clientId);
  }

  @Post('campaigns/:campaignId/retry-failed')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Retry all failed messages in a campaign' })
  @ApiResponse({ status: 200, description: 'Failed messages retry initiated' })
  retryFailedMessages(
    @Param('campaignId') campaignId: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.messagesService.retryFailedMessages(clientId, campaignId);
  }

  @Delete(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete message (failed or pending only)' })
  @ApiResponse({ status: 204, description: 'Message deleted successfully' })
  @ApiResponse({ status: 400, description: 'Only failed/pending messages can be deleted' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    await this.messagesService.delete(id, clientId);
  }
}
