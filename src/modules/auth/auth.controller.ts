import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IamClientService } from '../../common/events/event-publisher.service';
import { LoggerService } from '../../common/logger/logger.service';
import { commands } from '../../common/constants/commands';
import { LoginDto } from '../user/dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly iamClient: IamClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticates user and returns JWT token',
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 400, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    try {
      this.logger.log(
        `Auth login request: ${JSON.stringify({ email: loginDto.email, password: '***' })}`,
        'API Gateway - authLogin',
      );

      const response = await this.iamClient.sendCommand(
        commands.LOGIN,
        loginDto,
      );

      this.logger.log(
        `Auth login successful: ${loginDto.email}`,
        'API Gateway - authLogin',
      );

      return response;
    } catch (error) {
      this.logger.error(
        `Error in auth login: ${JSON.stringify(error)}`,
        'API Gateway - authLogin',
      );

      throw error;
    }
  }
}
