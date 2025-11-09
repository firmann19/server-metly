import { IsDateString } from 'class-validator';

export class RescheduleBookingDto {
  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}
