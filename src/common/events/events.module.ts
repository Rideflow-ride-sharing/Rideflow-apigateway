import { Module } from '@nestjs/common';
import { IamClientService } from './event-publisher.service';
import { DriverClientService } from './driverClient.service';
import { GeoClientService } from './geoClient.service';
import { MatchingClientService } from './matchingClient.service';
import { TripClientService } from './tripClient.service';
import { PaymentClientService } from './paymentClient.service';
import { LoggerService } from '../logger/logger.service';

@Module({
  providers: [IamClientService, DriverClientService, GeoClientService, MatchingClientService, TripClientService, PaymentClientService, LoggerService],
  exports: [IamClientService, DriverClientService, GeoClientService, MatchingClientService, TripClientService, PaymentClientService],
})
export class EventsModule {}

