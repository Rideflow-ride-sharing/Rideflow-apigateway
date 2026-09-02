import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartTripDto {
  @ApiProperty({ description: 'Trip identifier', example: 'trip_123456' })
  @IsString()
  @IsNotEmpty()
  tripId: string;
}

