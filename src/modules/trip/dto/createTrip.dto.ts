import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
  ValidateNested,
  Matches,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class LocationDto {
  @ApiProperty({ description: 'Latitude coordinate', example: 12.9716, minimum: -90, maximum: 90 })
  @IsNumber()
  @Min(-90, { message: 'Latitude must be between -90 and 90' })
  @Max(90, { message: 'Latitude must be between -90 and 90' })
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate', example: 77.5946, minimum: -180, maximum: 180 })
  @IsNumber()
  @Min(-180, { message: 'Longitude must be between -180 and 180' })
  @Max(180, { message: 'Longitude must be between -180 and 180' })
  longitude: number;
}

export class CreateTripDto {
  @ApiProperty({ description: 'Unique trip identifier', example: 'trip_123456', pattern: '^trip_[a-zA-Z0-9_-]+$' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^trip_[a-zA-Z0-9_-]+$/, { message: 'Trip ID must start with "trip_" followed by alphanumeric characters, hyphens, or underscores' })
  tripId: string;

  @ApiProperty({ description: 'Rider identifier', example: 'rider_123' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: 'Rider ID must contain only alphanumeric characters, hyphens, or underscores' })
  riderId: string;

  @ApiProperty({ description: 'Pickup location coordinates', type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  pickupLocation: LocationDto;

  @ApiProperty({ description: 'Dropoff location coordinates', type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  dropoffLocation: LocationDto;

  @ApiProperty({ description: 'Driver identifier', example: 'driver_456' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: 'Driver ID must contain only alphanumeric characters, hyphens, or underscores' })
  driverId: string;

  @ApiProperty({ required: false, description: 'Pricing / surge city code', example: 'BLR' })
  @IsOptional()
  @IsString()
  cityCode?: string;

  @ApiProperty({ required: false, description: 'Surge / demand area id (align with matching requests)', example: 'KORAMANGALA' })
  @IsOptional()
  @IsString()
  areaId?: string;

  @ApiProperty({ required: false, description: 'Vehicle type for fare tables', example: 'SEDAN' })
  @IsOptional()
  @IsString()
  vehicleType?: string;
}


