import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { ErrorMessages, SuccessMessages } from '../../common/constants';
import { IamClientService } from '../../common/events/event-publisher.service';
import { commands } from '../../common/constants/commands';

@Injectable()
export class UserService {
  constructor(
    private readonly logger: LoggerService,
    private readonly iamClient: IamClientService,
  ) {}

  async create(createUserDto: any) {

    this.logger.log('Creating user', 'API Gateway - create');

    const response = await this.iamClient.sendCommand(commands.CREATE_USER, createUserDto);

    return response;
  }

  async findAll() {

    this.logger.log('Finding all users', 'API Gateway - findAll');

    const response = await this.iamClient.sendCommand(commands.GET_USERS, {});

    return response;
  }

  async findOne(id: string) {

    this.logger.log(`Finding user with id: ${id}`, 'API Gateway - findOne');

    const response = await this.iamClient.sendCommand(commands.GET_USER, { id });

    return response;
  }

  async update(id: string, updateUserDto: any) {

    this.logger.log(`Updating user with id: ${id}`, 'API Gateway - update');

    const response = await this.iamClient.sendCommand(commands.UPDATE_USER, { id, ...updateUserDto });

    return response;
  }

  async remove(id: string) {

    this.logger.log(`Deleting user with id: ${id}`, 'API Gateway - remove');

    const response = await this.iamClient.sendCommand(commands.DELETE_USER, { id });

    return response;
  }

  async register(registerDto: any) {

    this.logger.log('Registering user', 'API Gateway - register');

    const response = await this.iamClient.sendCommand(commands.REGISTER_USER, registerDto);

    return response;
  }

  async driverSignup(signupDto: any) {

    this.logger.log('Driver signup', 'API Gateway - driverSignup');

    const response = await this.iamClient.sendCommand(commands.DRIVER_SIGNUP, signupDto);

    return response;
  }

  async login(loginDto: any) {

    this.logger.log('User login', 'API Gateway - login');

    const response = await this.iamClient.sendCommand(commands.LOGIN, loginDto);

    return response;
  }
}

