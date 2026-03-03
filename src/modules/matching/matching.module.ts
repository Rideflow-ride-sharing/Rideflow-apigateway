import { Module } from '@nestjs/common';
import { MatchingController } from './matching.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [MatchingController],
  providers: [LoggerService],
})
export class MatchingModule {}





