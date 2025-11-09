import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { OrganizerModule } from './organizer/organizer.module';
import { BookingModule } from './booking/booking.module';
import { SlotModule } from './slot/slot.module';

@Module({
  imports: [PrismaModule, OrganizerModule, BookingModule, SlotModule],
})
export class AppModule {}
