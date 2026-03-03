import { Module } from '@nestjs/common';
import { GeoController } from './geo.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [GeoController],
  providers: [LoggerService],
})
export class GeoModule {}





