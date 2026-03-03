import { IsString, IsNotEmpty, IsEnum, IsNumber, IsObject } from 'class-validator';

export class InitiatePaymentDto {
  @IsString()
  @IsNotEmpty()
  tripId: string;

  @IsString()
  @IsNotEmpty()
  riderId: string;

  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsNumber()
  fareAmount: number;

  @IsObject()
  fareBreakdown: {
    baseFare: number;
    distanceFare: number;
    timeFare: number;
    surgeMultiplier: number;
    totalFare: number;
  };

  @IsEnum(['CASH', 'UPI'])
  paymentMode: string;
}


