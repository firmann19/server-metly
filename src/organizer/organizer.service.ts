import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrganizerDto } from 'src/common/dto/create-organizer.dto';
import { UpdateOrganizerDto } from 'src/common/dto/update-organizer.dto';

@Injectable()
export class OrganizerService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateOrganizerDto) {
    return this.prisma.organizer.create({
      data: {
        ...data,
        workingHours: data.workingHours ?? {},
        blackoutDates: data.blackoutDates ?? {},
      },
    });
  }

  async findAll() {
    return this.prisma.organizer.findMany({
      include: {
        bookings: true,
      },
    });
  }

  async findById(id: number) {
    return this.prisma.organizer.findUnique({
      where: { id },
      include: {
        bookings: true,
      },
    });
  }

  async update(id: number, data: UpdateOrganizerDto) {
    return this.prisma.organizer.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    return this.prisma.$transaction(async (tx) => {
      await tx.booking.deleteMany({ where: { organizerId: id } });
      return tx.organizer.delete({ where: { id } });
    });
  }
}
