import { IsString, IsNotEmpty, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleTypeArray } from '../../../common/constants/vehicle-types';

export class GoOnlineDto {
  @ApiProperty({ description: 'Driver identifier', example: 'driver_123' })
  @IsString()
  @IsNotEmpty()
  driverId: string;

  @ApiProperty({ description: 'Vehicle type', enum: VehicleTypeArray, example: 'SEDAN' })
  @IsString()
  @IsNotEmpty()
  @IsIn(VehicleTypeArray, { message: 'Vehicle type must be one of: SEDAN, SUV, HATCHBACK, BIKE, AUTO' })
  vehicleType: string;
}


