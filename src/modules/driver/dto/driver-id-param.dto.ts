import { IsString, IsNotEmpty } from 'class-validator';

export class DriverIdParamDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;
}




