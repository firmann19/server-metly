import { Controller, Get, Query } from '@nestjs/common';
import { SlotService } from './slot.service';
import { GetAvailableSlotsDto } from 'src/common/dto/get-available-slots.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';

@ApiTags('Slots')
@Controller('slots')
export class SlotController {
  constructor(private readonly slotService: SlotService) {}

  @Get()
  @ApiOperation({
    summary: 'Get available time slots for an organizer',
    description:
      'Returns all available slots between two ISO dates, applying organizer rules such as working hours, buffers, blackout dates, and minimum notice.',
  })
  @ApiQuery({ name: 'organizerId', type: Number, required: true })
  @ApiQuery({
    name: 'from',
    type: String,
    required: true,
    example: '2025-11-07T00:00:00Z',
  })
  @ApiQuery({
    name: 'to',
    type: String,
    required: true,
    example: '2025-11-21T23:59:59Z',
  })
  @ApiResponse({
    status: 200,
    description: 'List of available time slots',
    schema: {
      example: [
        {
          startTime: '2025-11-07T09:00:00Z',
          endTime: '2025-11-07T09:30:00Z',
        },
        {
          startTime: '2025-11-07T10:00:00Z',
          endTime: '2025-11-07T10:30:00Z',
        },
      ],
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid date range or parameters' })
  getAvailableSlots(@Query() query: GetAvailableSlotsDto) {
    return this.slotService.getAvailableSlots(query);
  }
}
