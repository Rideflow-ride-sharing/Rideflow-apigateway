# Event-Driven Architecture Implementation

## Overview

The microservices have been converted from **synchronous request-response** to **asynchronous event-driven** communication using RabbitMQ.

## Architecture Change

### Before (Synchronous)
- Services used `client.send()` with `@MessagePattern` handlers
- Request-response pattern (blocking)
- Services waited for responses
- Tight coupling between services

### After (Event-Driven)
- Services use `client.emit()` with `@EventPattern` listeners
- Fire-and-forget pattern (non-blocking)
- Services publish events asynchronously
- Loose coupling between services

---

## Event Flow

### 1. Driver Events

**Publisher**: `driver-service`
**Events**:
- `driver.went_online` → Notifies geo-service
- `driver.went_offline` → Notifies geo-service
- `trip.assigned` → Notifies matching/geo services
- `trip.released` → Notifies matching/geo services

**Listeners**:
- `geo-service` listens to `driver.went_online` and `driver.went_offline`

### 2. Trip Events

**Publisher**: `trip-service`
**Events**:
- `trip.created` → Notifies matching service
- `trip.completed` → Triggers payment calculation

**Listeners**:
- `payment-service` listens to `trip.completed`

### 3. Payment Events

**Publisher**: `payment-service`
**Events**:
- `payment.completed` → Updates trip status

**Listeners**:
- `trip-service` can listen to `payment.completed` (future implementation)

---

## Implementation Details

### Event Publisher Service

Each service that publishes events has an `EventPublisherService`:

```typescript
// Example: driver-service/src/common/services/event-publisher.service.ts
@Injectable()
export class EventPublisherService {
  private eventClient: ClientProxy;

  async publishDriverWentOnline(driverId: string, vehicleType: string) {
    this.eventClient.emit(Events.DRIVER_WENT_ONLINE, {
      driverId,
      vehicleType,
      timestamp: new Date(),
    });
  }
}
```

**Key Points**:
- Uses `client.emit()` (not `client.send()`)
- Fire-and-forget (no response expected)
- Events use RabbitMQ exchanges (not queues)

### Event Listeners

Services that need to react to events have listeners:

```typescript
// Example: geo-service/src/modules/geo/listeners/driver-events.listener.ts
@Controller()
export class DriverEventsListener {
  @EventPattern(Events.DRIVER_WENT_ONLINE)
  async handleDriverWentOnline(@Payload() event: DriverWentOnlineEvent) {
    // Handle event asynchronously
  }
}
```

**Key Points**:
- Uses `@EventPattern` (not `@MessagePattern`)
- No return value (async processing)
- Registered as controllers in modules

---

## Event Definitions

### Driver Events

```typescript
Events.DRIVER_WENT_ONLINE = 'driver.went_online'
Events.DRIVER_WENT_OFFLINE = 'driver.went_offline'
Events.TRIP_ASSIGNED = 'trip.assigned'
Events.TRIP_RELEASED = 'trip.released'
```

### Trip Events

```typescript
Events.TRIP_CREATED = 'trip.created'
Events.TRIP_COMPLETED = 'trip.completed'
Events.TRIP_STARTED = 'trip.started'
Events.TRIP_CANCELLED = 'trip.cancelled'
```

### Payment Events

```typescript
Events.PAYMENT_COMPLETED = 'payment.completed'
Events.PAYMENT_FAILED = 'payment.failed'
```

---

## Service Communication Flow

### Example: Trip Creation Flow

1. **API Gateway** receives `POST /trips/create`
2. **API Gateway** sends command to `trip-service` (synchronous - still needed for response)
3. **Trip Service** creates trip in database
4. **Trip Service** publishes `trip.created` event (async)
5. **Matching Service** receives event (if needed)
6. **Trip Service** returns response to API Gateway

### Example: Trip Completion Flow

1. **API Gateway** receives `POST /trips/end`
2. **API Gateway** sends command to `trip-service` (synchronous)
3. **Trip Service** completes trip, calculates distance/duration
4. **Trip Service** publishes `trip.completed` event (async)
5. **Payment Service** receives event and can trigger fare calculation
6. **Trip Service** returns response immediately (doesn't wait for payment)

### Example: Driver Goes Online Flow

1. **API Gateway** receives `POST /drivers/go-online`
2. **API Gateway** sends command to `driver-service` (synchronous)
3. **Driver Service** updates driver status
4. **Driver Service** publishes `driver.went_online` event (async)
5. **Geo Service** receives event and updates driver availability
6. **Driver Service** returns response immediately

---

## Benefits

### 1. **Decoupling**
- Services don't need to know about each other
- Events are published to a message broker
- Services subscribe to events they care about

### 2. **Scalability**
- Events are processed asynchronously
- Services can scale independently
- No blocking operations

### 3. **Resilience**
- If a listener is down, events are queued
- Services can process events when available
- No cascading failures

### 4. **Flexibility**
- Easy to add new event listeners
- Services can subscribe to multiple events
- Event sourcing capabilities

---

## Files Modified

### Event Publishers
- `driver-service/src/common/services/event-publisher.service.ts` (updated to use RabbitMQ)
- `trip-service/src/common/services/event-publisher.service.ts` (new)
- `api-gateway/src/common/services/event-publisher.service.ts` (new)

### Event Listeners
- `payment-service/src/modules/payment/listeners/trip-events.listener.ts` (new)
- `geo-service/src/modules/geo/listeners/driver-events.listener.ts` (new)

### Event Constants
- `api-gateway/src/common/constants/events.ts` (new)
- `trip-service/src/common/constants/events.ts` (new)
- `payment-service/src/common/constants/events.ts` (new)
- `geo-service/src/common/constants/events.ts` (new)

### Service Updates
- `trip-service/src/modules/trip/trip.service.ts` (publishes events)
- `driver-service/src/modules/driver/driver.service.ts` (already publishes events)
- `driver-service/src/app.module.ts` (removed EventEmitterModule)

---

## Current vs Future

### Current Implementation
- ✅ Driver events published via RabbitMQ
- ✅ Trip events published via RabbitMQ
- ✅ Event listeners in payment and geo services
- ⚠️ Still using synchronous commands for request-response (needed for API responses)

### Future Enhancements
- Add more event listeners (matching service for trip.created)
- Implement event sourcing
- Add event replay capabilities
- Add event versioning
- Implement saga pattern for distributed transactions

---

## Testing Events

### Publish Event (Manual Test)
```typescript
// In driver service
await eventPublisher.publishDriverWentOnline('driver_123', 'SEDAN');
```

### Listen to Event
```typescript
// In geo service
@EventPattern(Events.DRIVER_WENT_ONLINE)
async handleDriverWentOnline(@Payload() event) {
  console.log('Driver went online:', event);
}
```

---

## RabbitMQ Configuration

Events use RabbitMQ exchanges (not queues) for pub/sub pattern:
- Events are broadcast to all subscribers
- Multiple services can listen to the same event
- No response expected (fire-and-forget)

---

## Notes

1. **Hybrid Approach**: We still use synchronous commands (`@MessagePattern`) for request-response operations where the API Gateway needs an immediate response. Events (`@EventPattern`) are used for async notifications.

2. **Event Ordering**: Events are processed asynchronously, so order is not guaranteed. If ordering is critical, use event sourcing or sequence numbers.

3. **Idempotency**: Event handlers should be idempotent (safe to process the same event multiple times).

4. **Error Handling**: Event processing failures should be logged and handled gracefully. Consider dead-letter queues for failed events.

---

## Summary

✅ **Converted to Event-Driven Architecture**
- Services now communicate via RabbitMQ events
- Asynchronous, non-blocking communication
- Loose coupling between services
- Better scalability and resilience

The system now uses a **hybrid approach**:
- **Synchronous commands** for request-response (API Gateway → Services)
- **Asynchronous events** for cross-service notifications (Service → Service)


