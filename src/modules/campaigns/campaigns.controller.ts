import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CampaignsService } from './campaigns.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { UserRole, CampaignStatus } from '../../common/enums';
import {
  CreateCampaignDto,
  UpdateCampaignDto,
} from './dto';

@ApiTags('Campaigns')
@ApiBearerAuth()
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Create new campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or template not approved' })
  create(
    @CurrentUser('clientId') clientId: string,
    @Body() createCampaignDto: CreateCampaignDto,
  ) {
    return this.campaignsService.create(clientId, createCampaignDto);
  }

  @Get()
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get all campaigns for client' })
  @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: CampaignStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAll(
    @CurrentUser('clientId') clientId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: CampaignStatus,
    @Query('search') search?: string,
  ) {
    return this.campaignsService.findAll(clientId, {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status,
      search,
    });
  }

  @Get(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get campaign by ID' })
  @ApiResponse({ status: 200, description: 'Campaign retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  findOne(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.campaignsService.findOne(id, clientId);
  }

  @Put(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update campaign' })
  @ApiResponse({ status: 200, description: 'Campaign updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update campaign in progress' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  update(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
  ) {
    return this.campaignsService.update(id, clientId, updateCampaignDto);
  }

  @Delete(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete campaign' })
  @ApiResponse({ status: 204, description: 'Campaign deleted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot delete campaign in progress' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    await this.campaignsService.delete(id, clientId);
  }

  @Post(':id/start')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Start campaign execution' })
  @ApiResponse({ status: 200, description: 'Campaign started successfully' })
  @ApiResponse({ status: 400, description: 'Campaign cannot be started' })
  startCampaign(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.campaignsService.startCampaign(id, clientId);
  }

  @Post(':id/pause')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Pause campaign execution' })
  @ApiResponse({ status: 200, description: 'Campaign paused successfully' })
  @ApiResponse({ status: 400, description: 'Only in-progress campaigns can be paused' })
  pauseCampaign(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.campaignsService.pauseCampaign(id, clientId);
  }

  @Post(':id/resume')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Resume paused campaign' })
  @ApiResponse({ status: 200, description: 'Campaign resumed successfully' })
  @ApiResponse({ status: 400, description: 'Only paused campaigns can be resumed' })
  resumeCampaign(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.campaignsService.resumeCampaign(id, clientId);
  }

  @Get(':id/stats')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get campaign statistics' })
  @ApiResponse({ status: 200, description: 'Campaign statistics retrieved successfully' })
  getStats(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.campaignsService.getStats(id, clientId);
  }
}
