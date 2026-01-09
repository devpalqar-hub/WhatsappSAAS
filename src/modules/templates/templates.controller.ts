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
import { TemplatesService } from './templates.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { UserRole, TemplateCategory, TemplateStatus } from '../../common/enums';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  SubmitTemplateDto,
  ApproveTemplateDto,
  RejectTemplateDto,
} from './dto';

@ApiTags('Templates')
@ApiBearerAuth()
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Create new template' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or limit reached' })
  create(
    @CurrentUser('clientId') clientId: string,
    @Body() createTemplateDto: CreateTemplateDto,
  ) {
    return this.templatesService.create(clientId, createTemplateDto);
  }

  @Get()
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get all templates for client' })
  @ApiResponse({ status: 200, description: 'Templates retrieved successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, enum: TemplateCategory })
  @ApiQuery({ name: 'status', required: false, enum: TemplateStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAll(
    @CurrentUser('clientId') clientId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: TemplateCategory,
    @Query('status') status?: TemplateStatus,
    @Query('search') search?: string,
  ) {
    return this.templatesService.findAll(clientId, {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      category,
      status,
      search,
    });
  }

  @Get(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  findOne(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.templatesService.findOne(id, clientId);
  }

  @Put(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Update template' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update approved template' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  update(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
  ) {
    return this.templatesService.update(id, clientId, updateTemplateDto);
  }

  @Delete(':id')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete template' })
  @ApiResponse({ status: 204, description: 'Template deleted successfully' })
  @ApiResponse({ status: 400, description: 'Template is used in campaigns' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    await this.templatesService.delete(id, clientId);
  }

  @Post(':id/submit')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Submit template for WhatsApp verification' })
  @ApiResponse({ status: 200, description: 'Template submitted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid status or missing credentials' })
  submitForVerification(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.templatesService.submitForVerification(id, clientId);
  }

  @Post(':id/approve')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: '[Super Admin] Approve template' })
  @ApiResponse({ status: 200, description: 'Template approved successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  approveTemplate(
    @Param('id') id: string,
    @Body() approveDto: ApproveTemplateDto,
  ) {
    return this.templatesService.approveTemplate(id, approveDto.whatsappTemplateId);
  }

  @Post(':id/reject')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: '[Super Admin] Reject template' })
  @ApiResponse({ status: 200, description: 'Template rejected successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  rejectTemplate(
    @Param('id') id: string,
    @Body() rejectDto: RejectTemplateDto,
  ) {
    return this.templatesService.rejectTemplate(id, rejectDto.reason);
  }

  @Get(':id/status')
  @Roles(UserRole.CLIENT_ADMIN, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Check template status from WhatsApp' })
  @ApiResponse({ status: 200, description: 'Status retrieved successfully' })
  @ApiResponse({ status: 400, description: 'Template not submitted yet' })
  checkStatus(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.templatesService.checkTemplateStatus(id, clientId);
  }
}
