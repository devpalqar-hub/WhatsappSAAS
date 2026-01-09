import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ContactListsService } from './contact-lists.service';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { PlanValidityGuard } from '../../common/guards/plan-validity.guard';
import { CreateContactListDto } from './dto/create-contact-list.dto';
import { UpdateContactListDto } from './dto/update-contact-list.dto';

@ApiTags('Contact Lists')
@Controller('contact-lists')
@ApiBearerAuth()
@UseGuards(PlanValidityGuard)
export class ContactListsController {
  constructor(private readonly contactListsService: ContactListsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new contact list' })
  async create(
    @CurrentUser('clientId') clientId: string,
    @Body() createDto: CreateContactListDto,
  ) {
    return this.contactListsService.create(clientId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all contact lists' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @CurrentUser('clientId') clientId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.contactListsService.findAll(clientId, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contact list by ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactListsService.findOne(id, clientId);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get contact list statistics' })
  async getStats(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactListsService.getStats(id, clientId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact list' })
  async update(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
    @Body() updateDto: UpdateContactListDto,
  ) {
    return this.contactListsService.update(id, clientId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete contact list' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactListsService.delete(id, clientId);
  }
}
