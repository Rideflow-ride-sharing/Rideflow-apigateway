import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  Matches,
  IsDateString,
  MaxLength,
  IsIn,
} from 'class-validator';

export class DriverSignupDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(50, { message: 'Name must not exceed 50 characters' })
  name: string;

  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  @MaxLength(100, { message: 'Email must not exceed 100 characters' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Phone is required' })
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be exactly 10 digits' })
  phone: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(100, { message: 'Password must not exceed 100 characters' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Vehicle type is required' })
  @IsIn(['CAR', 'BIKE', 'SEDAN'], { message: 'Vehicle type must be one of: CAR, BIKE, SEDAN' })
  vehicleType: string;

  @IsString()
  @IsNotEmpty({ message: 'Vehicle number is required' })
  @MaxLength(20, { message: 'Vehicle number must not exceed 20 characters' })
  vehicleNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'License number is required' })
  @MaxLength(30, { message: 'License number must not exceed 30 characters' })
  licenseNumber: string;

  @IsDateString({}, { message: 'License expiry must be a valid date (YYYY-MM-DD format)' })
  @IsNotEmpty({ message: 'License expiry is required' })
  licenseExpiry: string;

  @IsString()
  @IsNotEmpty({ message: 'Aadhar number is required' })
  @Matches(/^[0-9]{12}$/, { message: 'Aadhar number must be exactly 12 digits' })
  aadharNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'PAN number is required' })
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN number format. Expected format: ABCDE1234F' })
  panNumber: string;
}


