import { Module } from '@nestjs/common';
import { IamClientService } from './event-publisher.service';
import { LoggerService } from '../logger/logger.service';

@Module({
  providers: [IamClientService, LoggerService],
  exports: [IamClientService],
})
export class EventsModule {}

