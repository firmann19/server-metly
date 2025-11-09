import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsEmail,
  IsString,
  IsOptional,
  IsEnum,
  IsDate,
} from 'class-validator';
import { BookingStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @ApiProperty({ example: 1, description: 'Organizer ID' })
  @IsInt()
  organizerId: number;

  @ApiProperty({ example: 'Jane Smith', description: 'Invitee name' })
  @IsString()
  inviteeName: string;

  @ApiProperty({ example: 'jane@example.com', description: 'Invitee email' })
  @IsEmail()
  inviteeEmail: string;

  @ApiProperty({
    example: '2025-11-07T10:00:00.000Z',
    description: 'Start time of the meeting (ISO 8601)',
  })
  @Type(() => Date)
  @IsDate()
  startTime: Date;

  @ApiProperty({
    example: '2025-11-07T10:30:00.000Z',
    description: 'End time of the meeting (ISO 8601)',
  })
  @Type(() => Date)
  @IsDate()
  endTime: Date;

  @ApiProperty({
    required: false,
    enum: BookingStatus,
    example: BookingStatus.CONFIRMED,
  })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
