import { Controller, Get, Post, Body, Put, Param, Delete } from '@nestjs/common';
import { UserService } from './user.service';
import { LoggerService } from '../../common/logger/logger.service';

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
  async findAll() {

    this.logger.log('Finding all users', 'API Gateway - findAll');

    return this.userService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {

    this.logger.log(`Finding user with id: ${id}`, 'API Gateway - findOne');

    return this.userService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: any) {

    this.logger.log(`Updating user with id: ${id}`, 'API Gateway - update');

    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {

    this.logger.log(`Deleting user with id: ${id}`, 'API Gateway - remove');

    return this.userService.remove(id);
  }
}

