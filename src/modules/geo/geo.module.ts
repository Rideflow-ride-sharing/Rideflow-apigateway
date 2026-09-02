import { Module } from '@nestjs/common';
import { GeoGateway } from './geo.gateway';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [EventsModule, JwtModule],
  controllers: [],
  providers: [LoggerService, GeoGateway],
})
export class GeoModule {}





