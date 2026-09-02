import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { IamClientService } from '../../common/events/event-publisher.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { ErrorMessages } from '../../common/constants';
import {
  RegisterUserDto,
  DriverSignupDto,
  UpdateUserDto,
  UserIdParamDto,
} from './dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(
    private readonly iamClient: IamClientService,
    private readonly logger: LoggerService,
  ) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user profile', description: 'Returns the profile of the authenticated user' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@Request() req: any) {
    try {

      this.logger.log(
        `Getting user profile with userId: ${req.user.userId}`,
        'API Gateway - getProfile',
      );

      const response = await this.iamClient.sendCommand(commands.GET_USER, { id: req.user.userId });

      this.logger.log(
        `User profile fetched successfully: ${req.user.userId}`,
        'API Gateway - getProfile',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in getting user profile: ${JSON.stringify(error)}`,
        'API Gateway - getProfile',
      );

      throw error;
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get user by ID', description: 'Retrieves a user by their ID' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param() params: UserIdParamDto) {
    try {

      this.logger.log(
        `Finding user with id: ${params.id}`,
        'API Gateway - findOne',
      );

      const response = await this.iamClient.sendCommand(commands.GET_USER, { id: params.id });

      this.logger.log(
        `User fetched successfully: ${params.id}`,
        'API Gateway - findOne',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in finding user: ${JSON.stringify(error)}`,
        'API Gateway - findOne',
      );

      throw error;
    }
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update user', description: 'Updates user details' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async update(@Param() params: UserIdParamDto, @Body() updateUserDto: UpdateUserDto) {
    try {

      this.logger.log(
        `Updating user with id: ${params.id}, payload: ${JSON.stringify(updateUserDto)}`,
        'API Gateway - update',
      );

      const response = await this.iamClient.sendCommand(commands.UPDATE_USER, { id: params.id, ...updateUserDto });

      this.logger.log(
        `User updated successfully: ${params.id}`,
        'API Gateway - update',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in updating user: ${JSON.stringify(error)}`,
        'API Gateway - update',
      );

      throw error;
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete user', description: 'Deletes a user account' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async remove(@Param() params: UserIdParamDto) {
    try {

      this.logger.log(
        `Deleting user with id: ${params.id}`,
        'API Gateway - remove',
      );

      const response = await this.iamClient.sendCommand(commands.DELETE_USER, { id: params.id });

      this.logger.log(
        `User deleted successfully: ${params.id}`,
        'API Gateway - remove',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in deleting user: ${JSON.stringify(error)}`,
        'API Gateway - remove',
      );

      throw error;
    }
  }

  @Post('register')
  @ApiOperation({ summary: 'Register user', description: 'Registers a new user (rider)' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async register(@Body() registerDto: RegisterUserDto) {
    try {

      this.logger.log(
        `User registration request: ${JSON.stringify({ ...registerDto, password: '***' })}`,
        'API Gateway - register',
      );

      const response = await this.iamClient.sendCommand(commands.REGISTER_USER, registerDto);

      this.logger.log(
        `User registered successfully: ${registerDto.email}`,
        'API Gateway - register',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in user registration: ${JSON.stringify(error)}`,
        'API Gateway - register',
      );

      throw error;
    }
  }

  @Post('driver/signup')
  @ApiOperation({ summary: 'Driver signup', description: 'Registers a new driver' })
  @ApiResponse({ status: 201, description: 'Driver registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async driverSignup(@Body() signupDto: DriverSignupDto) {
    try {

      this.logger.log(
        `Driver signup request: ${JSON.stringify({ ...signupDto, password: '***' })}`,
        'API Gateway - driverSignup',
      );

      const response = await this.iamClient.sendCommand(commands.DRIVER_SIGNUP, signupDto);

      this.logger.log(
        `Driver registered successfully: ${signupDto.email}`,
        'API Gateway - driverSignup',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in driver signup: ${JSON.stringify(error)}`,
        'API Gateway - driverSignup',
      );

      throw error;
    }
  }


}

