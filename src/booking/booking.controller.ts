import { Controller, Post, Get, Param, Body, Patch } from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto } from 'src/common/dto/create-booking.dto';
import { RescheduleBookingDto } from 'src/common/dto/reschedule-booking.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking (invitee books a slot)' })
  @ApiResponse({ status: 201, description: 'Booking created successfully' })
  @ApiResponse({
    status: 400,
    description: 'Slot not available or invalid data',
  })
  create(@Body() createBookingDto: CreateBookingDto) {
    return this.bookingService.create({
      ...createBookingDto,
      startTime: new Date(createBookingDto.startTime),
      endTime: new Date(createBookingDto.endTime),
    });
  }

  @Get()
  @ApiOperation({ summary: 'List all bookings across all organizers' })
  @ApiResponse({
    status: 200,
    description: 'All bookings fetched successfully',
  })
  findAllBookings() {
    return this.bookingService.findAll();
  }

  @Patch('cancel/:id')
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Booking canceled successfully' })
  cancel(@Param('id') id: string) {
    return this.bookingService.cancel(Number(id));
  }

  @Patch('reschedule/:id')
  @ApiOperation({ summary: 'Reschedule an existing booking' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Booking rescheduled successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid time range or overlap' })
  reschedule(@Param('id') id: string, @Body() body: RescheduleBookingDto) {
    return this.bookingService.reschedule(
      Number(id),
      new Date(body.startTime),
      new Date(body.endTime),
    );
  }
}
