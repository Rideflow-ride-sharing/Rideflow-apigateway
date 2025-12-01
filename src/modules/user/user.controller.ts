import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly logger: LoggerService,
  ) {}

  @Post()
  async create(@Body() createUserDto: any) {

    this.logger.log('Creating user', 'API Gateway - create');

    return this.userService.create(createUserDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {

    this.logger.log('Finding all users', 'API Gateway - findAll');

    return this.userService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {

    this.logger.log(`Finding user with id: ${id}`, 'API Gateway - findOne');

    return this.userService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateUserDto: any) {

    this.logger.log(`Updating user with id: ${id}`, 'API Gateway - update');

    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {

    this.logger.log(`Deleting user with id: ${id}`, 'API Gateway - remove');

    return this.userService.remove(id);
  }

  @Post('register')
  async register(@Body() registerDto: any) {

    this.logger.log('User registration request', 'API Gateway - register');

    return this.userService.register(registerDto);
  }

  @Post('driver/signup')
  async driverSignup(@Body() signupDto: any) {

    this.logger.log('Driver signup request', 'API Gateway - driverSignup');

    return this.userService.driverSignup(signupDto);
  }

  @Post('login')
  async login(@Body() loginDto: any) {

    this.logger.log('User login request', 'API Gateway - login');

    return this.userService.login(loginDto);
  }
}

