import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { CreateOrganizerDto } from 'src/common/dto/create-organizer.dto';
import { UpdateOrganizerDto } from 'src/common/dto/update-organizer.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('Organizers')
@Controller('organizers')
export class OrganizerController {
  constructor(private readonly organizerService: OrganizerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new organizer' })
  @ApiResponse({ status: 201, description: 'Organizer created successfully' })
  create(@Body() createOrganizerDto: CreateOrganizerDto) {
    return this.organizerService.create(createOrganizerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all organizers' })
  @ApiResponse({ status: 200, description: 'List of organizers returned' })
  findAll() {
    return this.organizerService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an organizer by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Organizer details returned' })
  @ApiResponse({ status: 404, description: 'Organizer not found' })
  findOne(@Param('id') id: string) {
    return this.organizerService.findById(Number(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update organizer settings' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Organizer updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateOrganizerDto: UpdateOrganizerDto,
  ) {
    return this.organizerService.update(Number(id), updateOrganizerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an organizer' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Organizer deleted successfully' })
  remove(@Param('id') id: string) {
    return this.organizerService.delete(Number(id));
  }
}
