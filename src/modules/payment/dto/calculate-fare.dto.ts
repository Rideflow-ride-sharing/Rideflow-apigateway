import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CalculateFareDto {
  @IsString()
  @IsNotEmpty()
  tripId: string;

  @IsString()
  @IsNotEmpty()
  riderId: string;

  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsString()
  @IsNotEmpty()
  cityCode: string;

  @IsString()
  @IsNotEmpty()
  areaId: string;

  @IsNumber()
  @Min(0)
  distanceInKm: number;

  @IsNumber()
  @Min(0)
  durationInMinutes: number;

  @IsString()
  @IsNotEmpty()
  vehicleType: string;

  @IsNumber()
  @Min(0)
  supply: number;

  @IsNumber()
  @Min(0)
  demand: number;
}

