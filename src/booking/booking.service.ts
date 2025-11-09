import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from '@prisma/client';
import { CreateBookingDto } from 'src/common/dto/create-booking.dto';

@Injectable()
export class BookingService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateBookingDto) {
    const startTime = new Date(data.startTime);
    const endTime = new Date(data.endTime);

    if (startTime >= endTime) {
      throw new BadRequestException(
        'Invalid time range: startTime must be before endTime',
      );
    }

    const overlap = await this.prisma.booking.findFirst({
      where: {
        organizerId: data.organizerId,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
        status: { not: BookingStatus.CANCELED },
      },
    });

    if (overlap) {
      throw new BadRequestException('Slot not available');
    }

    return this.prisma.booking.create({
      data: {
        ...data,
        startTime,
        endTime,
        status: data.status ?? BookingStatus.CONFIRMED,
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: { organizer: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancel(id: number) {
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELED },
    });
  }

  async reschedule(id: number, newStart: Date, newEnd: Date) {
    if (newStart >= newEnd) {
      throw new BadRequestException(
        'Invalid time range: startTime must be before endTime',
      );
    }

    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new BadRequestException('Booking not found');

    const overlap = await this.prisma.booking.findFirst({
      where: {
        organizerId: booking.organizerId,
        id: { not: id },
        startTime: { lt: newEnd },
        endTime: { gt: newStart },
        status: { not: BookingStatus.CANCELED },
      },
    });

    if (overlap) throw new BadRequestException('New slot unavailable');

    return this.prisma.booking.update({
      where: { id },
      data: {
        startTime: newStart,
        endTime: newEnd,
        status: BookingStatus.RESCHEDULED,
      },
    });
  }
}
