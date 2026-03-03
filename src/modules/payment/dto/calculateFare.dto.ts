import { IsString, IsNotEmpty, IsNumber, Min, IsIn } from 'class-validator';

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

  @IsNumber()
  @Min(0)
  supply: number;

  @IsNumber()
  @Min(0)
  demand: number;
}


