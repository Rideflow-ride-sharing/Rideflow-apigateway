import { IsString, IsNotEmpty } from 'class-validator';

export class EndTripDto {
  @IsString()
  @IsNotEmpty()
  tripId: string;
}



