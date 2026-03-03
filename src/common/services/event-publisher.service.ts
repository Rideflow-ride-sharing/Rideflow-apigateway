import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { LoggerService } from '../logger/logger.service';
import { Events, EventType } from '../constants/events';
import {
  DriverWentOnlineEvent,
  DriverWentOfflineEvent,
  TripCreatedEvent,
  TripCompletedEvent,
  PaymentCompletedEvent,
  TripAssignedEvent,
  TripReleasedEvent,
} from '../constants/events';

/**
 * RabbitMQ Event Publisher Service
 * Publishes events asynchronously using RabbitMQ (fire-and-forget)
 * Uses client.emit() instead of client.send() for async events
 */
@Injectable()
export class EventPublisherService implements OnModuleDestroy {
  private eventClient: ClientProxy;

  constructor(private readonly logger: LoggerService) {
    // Create a dedicated client for event publishing
    // Events use RabbitMQ exchanges (not queues) for pub/sub pattern
    this.eventClient = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: '', // Events don't use queues, they use exchanges
        queueOptions: {
          durable: false,
        },
      },
    });
  }

  /**
   * Publish driver went online event
   */
  async publishDriverWentOnline(event: DriverWentOnlineEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.DRIVER_WENT_ONLINE} for driver ${event.driverId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.DRIVER_WENT_ONLINE, event);
  }

  /**
   * Publish driver went offline event
   */
  async publishDriverWentOffline(event: DriverWentOfflineEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.DRIVER_WENT_OFFLINE} for driver ${event.driverId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.DRIVER_WENT_OFFLINE, event);
  }

  /**
   * Publish trip created event
   */
  async publishTripCreated(event: TripCreatedEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.TRIP_CREATED} for trip ${event.tripId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.TRIP_CREATED, event);
  }

  /**
   * Publish trip completed event
   */
  async publishTripCompleted(event: TripCompletedEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.TRIP_COMPLETED} for trip ${event.tripId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.TRIP_COMPLETED, event);
  }

  /**
   * Publish payment completed event
   */
  async publishPaymentCompleted(event: PaymentCompletedEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.PAYMENT_COMPLETED} for payment ${event.paymentId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.PAYMENT_COMPLETED, event);
  }

  /**
   * Publish trip assigned event
   */
  async publishTripAssigned(event: TripAssignedEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.TRIP_ASSIGNED} - trip ${event.tripId} to driver ${event.driverId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.TRIP_ASSIGNED, event);
  }

  /**
   * Publish trip released event
   */
  async publishTripReleased(event: TripReleasedEvent): Promise<void> {
    this.logger.log(
      `Publishing event: ${Events.TRIP_RELEASED} - trip ${event.tripId} from driver ${event.driverId}`,
      'EventPublisher',
    );
    this.eventClient.emit(Events.TRIP_RELEASED, event);
  }

  async onModuleDestroy() {
    await this.eventClient.close();
  }
}


