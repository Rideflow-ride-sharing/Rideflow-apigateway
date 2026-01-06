import { Module } from '@nestjs/common';
import { IamClientService } from './event-publisher.service';
import { DriverClientService } from './driver-client.service';
import { GeoClientService } from './geo-client.service';
import { MatchingClientService } from './matching-client.service';
import { TripClientService } from './trip-client.service';
import { PaymentClientService } from './payment-client.service';
import { LoggerService } from '../logger/logger.service';

@Module({
  providers: [IamClientService, DriverClientService, GeoClientService, MatchingClientService, TripClientService, PaymentClientService, LoggerService],
  exports: [IamClientService, DriverClientService, GeoClientService, MatchingClientService, TripClientService, PaymentClientService],
})
export class EventsModule {}

