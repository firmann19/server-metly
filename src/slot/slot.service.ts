import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DateTime } from 'luxon';
import { GetAvailableSlotsDto } from 'src/common/dto/get-available-slots.dto';

@Injectable()
export class SlotService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailableSlots(dto: GetAvailableSlotsDto) {
    const { organizerId, from, to } = dto;

    const organizer = await this.prisma.organizer.findUnique({
      where: { id: organizerId },
    });

    if (!organizer) throw new BadRequestException('Organizer not found');

    const {
      workingHours,
      meetingDuration,
      bufferMinutes,
      blackoutDates,
      timezone,
      minNoticeMinutes,
    } = organizer;

    if (!workingHours || typeof workingHours !== 'object') {
      throw new BadRequestException('Organizer working hours not configured');
    }

    const fromDate = DateTime.fromISO(from, { zone: timezone });
    const toDate = DateTime.fromISO(to, { zone: timezone });
    const now = DateTime.now().setZone(timezone);

    if (!fromDate.isValid || !toDate.isValid)
      throw new BadRequestException('Invalid date format');

    const existingBookings = await this.prisma.booking.findMany({
      where: {
        organizerId,
        status: { not: 'CANCELED' },
        startTime: { gte: fromDate.toJSDate(), lte: toDate.toJSDate() },
      },
    });

    const blackoutSet = new Set(
      blackoutDates ? Object.keys(blackoutDates) : [],
    );

    const availableSlots: { start: string; end: string }[] = [];

    for (let date = fromDate; date <= toDate; date = date.plus({ days: 1 })) {
      const dayName = date.toFormat('cccc').toLowerCase(); // contoh: 'monday'
      const dayHours = workingHours[dayName];

      if (!dayHours || !dayHours.start || !dayHours.end) continue;

      const dateStr = date.toISODate();
      if (blackoutSet.has(dateStr)) continue;

      const startWork = DateTime.fromFormat(dayHours.start, 'HH:mm', {
        zone: timezone,
      }).set({ year: date.year, month: date.month, day: date.day });

      const endWork = DateTime.fromFormat(dayHours.end, 'HH:mm', {
        zone: timezone,
      }).set({ year: date.year, month: date.month, day: date.day });

      let cursor = startWork;

      while (cursor.plus({ minutes: meetingDuration }) <= endWork) {
        const slotStart = cursor;
        const slotEnd = cursor.plus({ minutes: meetingDuration });

        // Minimum notice check
        if (slotStart.diff(now, 'minutes').minutes < minNoticeMinutes) {
          cursor = cursor.plus({ minutes: meetingDuration + bufferMinutes });
          continue;
        }

        // Overlap check
        const hasOverlap = existingBookings.some((b) => {
          const bookedStart = DateTime.fromJSDate(b.startTime).setZone(
            timezone,
          );
          const bookedEnd = DateTime.fromJSDate(b.endTime).setZone(timezone);
          return slotStart < bookedEnd && slotEnd > bookedStart;
        });
        if (hasOverlap) {
          cursor = cursor.plus({ minutes: meetingDuration + bufferMinutes });
          continue;
        }

        // Buffer check
        const hasBufferConflict = existingBookings.some((b) => {
          const bookedStart = DateTime.fromJSDate(b.startTime).setZone(
            timezone,
          );
          const bookedEnd = DateTime.fromJSDate(b.endTime).setZone(timezone);
          return (
            Math.abs(slotStart.diff(bookedEnd, 'minutes').minutes) <
              bufferMinutes ||
            Math.abs(bookedStart.diff(slotEnd, 'minutes').minutes) <
              bufferMinutes
          );
        });
        if (hasBufferConflict) {
          cursor = cursor.plus({ minutes: meetingDuration + bufferMinutes });
          continue;
        }

        availableSlots.push({
          start: slotStart.toISO(),
          end: slotEnd.toISO(),
        });

        cursor = cursor.plus({ minutes: meetingDuration + bufferMinutes });
      }
    }

    return availableSlots;
  }
}
