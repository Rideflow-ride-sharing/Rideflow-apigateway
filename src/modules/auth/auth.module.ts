import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { IamClientService } from '../../common/events/event-publisher.service';

@Module({
  controllers: [AuthController],
  providers: [LoggerService, IamClientService],
})
export class AuthModule {}



