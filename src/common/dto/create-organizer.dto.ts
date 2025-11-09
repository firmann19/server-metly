import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsInt,
  IsOptional,
  IsObject,
  Min,
} from 'class-validator';

export class CreateOrganizerDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Asia/Jakarta' })
  @IsString()
  timezone: string;

  @ApiProperty({
    example: {
      monday: { start: '09:00', end: '17:00' },
      tuesday: { start: '09:00', end: '17:00' },
    },
  })
  @IsObject()
  workingHours: Record<string, any>;

  @ApiProperty({ example: 30, description: 'Meeting duration in minutes' })
  @IsInt()
  @Min(1)
  meetingDuration: number;

  @ApiProperty({ example: 10, description: 'Buffer time in minutes' })
  @IsInt()
  @Min(0)
  bufferMinutes: number;

  @ApiProperty({ example: 60, description: 'Minimum notice in minutes' })
  @IsInt()
  @Min(0)
  minNoticeMinutes: number;

  @ApiProperty({
    required: false,
    example: { '2025-12-25': 'Christmas Holiday' },
  })
  @IsOptional()
  @IsObject()
  blackoutDates?: Record<string, any>;
}
