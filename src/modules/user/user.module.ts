import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [UserController],
  providers: [LoggerService],
})
export class UserModule {}

