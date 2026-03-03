/**
 * Event names for RabbitMQ event-driven communication
 * These are used with @EventPattern and client.emit() for async events
 */
export const Events = {
  // Driver Events
  DRIVER_WENT_ONLINE: 'driver.went_online',
  DRIVER_WENT_OFFLINE: 'driver.went_offline',
  DRIVER_LOCATION_UPDATED: 'driver.location_updated',

  // Trip Events
  TRIP_CREATED: 'trip.created',
  TRIP_STARTED: 'trip.started',
  TRIP_COMPLETED: 'trip.completed',
  TRIP_CANCELLED: 'trip.cancelled',
  TRIP_ASSIGNED: 'trip.assigned',
  TRIP_RELEASED: 'trip.released',

  // Payment Events
  PAYMENT_INITIATED: 'payment.initiated',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',

  // Matching Events
  MATCH_REQUESTED: 'match.requested',
  MATCH_FOUND: 'match.found',
  MATCH_FINALIZED: 'match.finalized',
} as const;

export type EventType = typeof Events[keyof typeof Events];

/**
 * Event payload interfaces
 */
export interface DriverWentOnlineEvent {
  driverId: string;
  vehicleType: string;
  timestamp: Date;
}

export interface DriverWentOfflineEvent {
  driverId: string;
  timestamp: Date;
}

export interface TripCreatedEvent {
  tripId: string;
  riderId: string;
  driverId: string;
  pickupLocation: { latitude: number; longitude: number };
  dropoffLocation: { latitude: number; longitude: number };
  timestamp: Date;
}

export interface TripCompletedEvent {
  tripId: string;
  riderId: string;
  driverId: string;
  distanceInKm: number;
  durationInMinutes: number;
  timestamp: Date;
}

export interface PaymentCompletedEvent {
  paymentId: string;
  tripId: string;
  riderId: string;
  fareAmount: number;
  timestamp: Date;
}

export interface TripAssignedEvent {
  tripId: string;
  driverId: string;
  timestamp: Date;
}

export interface TripReleasedEvent {
  tripId: string;
  driverId: string;
  timestamp: Date;
}


