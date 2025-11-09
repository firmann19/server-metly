import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsISO8601 } from 'class-validator';
import { Type } from 'class-transformer';

export class GetAvailableSlotsDto {
  @ApiProperty({
    example: 1,
    description: 'Organizer ID to fetch available slots for',
  })
  @IsInt()
  @Type(() => Number)
  organizerId: number;

  @ApiProperty({
    example: '2025-11-07T00:00:00Z',
    description: 'Start of the date range (ISO 8601)',
  })
  @IsISO8601()
  from: string;

  @ApiProperty({
    example: '2025-11-21T23:59:59Z',
    description: 'End of the date range (ISO 8601)',
  })
  @IsISO8601()
  to: string;
}
