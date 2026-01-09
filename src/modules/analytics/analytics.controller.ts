import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { UserRole } from '../../common/enums';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get dashboard overview analytics' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  getDashboard(@CurrentUser('clientId') clientId: string) {
    return this.analyticsService.getDashboard(clientId);
  }

  @Get('campaigns')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get campaign analytics' })
  @ApiResponse({ status: 200, description: 'Campaign analytics retrieved successfully' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  getCampaignAnalytics(
    @CurrentUser('clientId') clientId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getCampaignAnalytics(clientId, {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('templates')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get template usage analytics' })
  @ApiResponse({ status: 200, description: 'Template analytics retrieved successfully' })
  getTemplateAnalytics(@CurrentUser('clientId') clientId: string) {
    return this.analyticsService.getTemplateAnalytics(clientId);
  }

  @Get('contacts')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get contact analytics' })
  @ApiResponse({ status: 200, description: 'Contact analytics retrieved successfully' })
  getContactAnalytics(@CurrentUser('clientId') clientId: string) {
    return this.analyticsService.getContactAnalytics(clientId);
  }

  @Get('trends')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get message trends over time' })
  @ApiResponse({ status: 200, description: 'Message trends retrieved successfully' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'groupBy', required: false, enum: ['day', 'week', 'month'] })
  getMessageTrends(
    @CurrentUser('clientId') clientId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('groupBy') groupBy?: 'day' | 'week' | 'month',
  ) {
    return this.analyticsService.getMessageTrends(clientId, {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      groupBy,
    });
  }
}
