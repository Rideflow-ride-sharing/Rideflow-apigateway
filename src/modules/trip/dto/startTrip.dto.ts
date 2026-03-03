import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartTripDto {
  @ApiProperty({ description: 'Trip identifier', example: 'trip_123456' })
  @IsString()
  @IsNotEmpty()
  tripId: string;

  @ApiProperty({ description: '6-digit OTP for passenger verification', example: '123456' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;
}

