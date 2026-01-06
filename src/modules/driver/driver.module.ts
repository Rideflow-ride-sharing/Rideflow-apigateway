import { Module } from '@nestjs/common';
import { DriverController } from './driver.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [DriverController],
  providers: [LoggerService],
})
export class DriverModule {}

