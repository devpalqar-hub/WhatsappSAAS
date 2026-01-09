import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { PlanValidityGuard } from '../../common/guards/plan-validity.guard';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { BulkCreateContactDto } from './dto/bulk-create-contact.dto';
import { ContactStatus } from '../../common/enums';

@ApiTags('Contacts')
@Controller('contacts')
@ApiBearerAuth()
@UseGuards(PlanValidityGuard)
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new contact' })
  async create(
    @CurrentUser('clientId') clientId: string,
    @Body() createDto: CreateContactDto,
  ) {
    return this.contactsService.create(clientId, createDto);
  }

  @Post('bulk/:contactListId')
  @ApiOperation({ summary: 'Bulk create contacts' })
  async bulkCreate(
    @CurrentUser('clientId') clientId: string,
    @Param('contactListId') contactListId: string,
    @Body() bulkDto: BulkCreateContactDto,
  ) {
    return this.contactsService.bulkCreate(clientId, contactListId, bulkDto.contacts);
  }

  @Get('list/:contactListId')
  @ApiOperation({ summary: 'Get all contacts in a list' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ContactStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @CurrentUser('clientId') clientId: string,
    @Param('contactListId') contactListId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ContactStatus,
    @Query('search') search?: string,
  ) {
    return this.contactsService.findAll(clientId, contactListId, {
      page,
      limit,
      status,
      search,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contact by ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactsService.findOne(id, clientId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact' })
  async update(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
    @Body() updateDto: UpdateContactDto,
  ) {
    return this.contactsService.update(id, clientId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete contact' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactsService.delete(id, clientId);
  }

  @Post(':id/opt-out')
  @ApiOperation({ summary: 'Opt-out contact from communications' })
  async optOut(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactsService.optOut(id, clientId);
  }

  @Post(':id/opt-in')
  @ApiOperation({ summary: 'Opt-in contact for communications' })
  async optIn(
    @Param('id') id: string,
    @CurrentUser('clientId') clientId: string,
  ) {
    return this.contactsService.optIn(id, clientId);
  }
}
