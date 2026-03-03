import { Module } from '@nestjs/common';
import { TripController } from './trip.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [TripController],
  providers: [LoggerService],
})
export class TripModule {}





