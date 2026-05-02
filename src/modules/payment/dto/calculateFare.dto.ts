import { IsString, IsNotEmpty, IsNumber, Min, IsIn, IsOptional } from 'class-validator';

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
  @IsIn(['SEDAN', 'SUV', 'HATCHBACK', 'BIKE', 'AUTO'], { message: 'Vehicle type must be one of: SEDAN, SUV, HATCHBACK, BIKE, AUTO' })
  vehicleType: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  supply?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  demand?: number;

  @IsOptional()
  @IsNumber()
  pickupLatitude?: number;

  @IsOptional()
  @IsNumber()
  pickupLongitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.001)
  metricsRadiusMeters?: number;
}


