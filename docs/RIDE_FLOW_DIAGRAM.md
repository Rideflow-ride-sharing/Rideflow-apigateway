# Ride Flow Diagram - Uber-like Platform

## Complete Ride Lifecycle Flow

This diagram shows the complete flow from when a rider requests a ride until the ride is completed and payment is processed.

```mermaid
sequenceDiagram
    participant Rider as Rider App
    participant API as API Gateway
    participant IAM as IAM Service
    participant Trip as Trip Service
    participant Match as Matching Service
    participant Geo as Geo Service
    participant Driver as Driver Service
    participant DriverApp as Driver App
    participant Payment as Payment Service

    Note over Rider,Payment: 1. AUTHENTICATION & DRIVER AVAILABILITY
    Rider->>API: POST /auth/login
    API->>IAM: Authenticate user
    IAM-->>API: JWT Token
    API-->>Rider: JWT Token

    DriverApp->>API: POST /drivers/go-online
    API->>Driver: Go Online Command
    Driver->>Driver: Update status to ONLINE
    Driver-->>Geo: Event: driver.went_online
    Geo->>Geo: Add driver to available pool
    Driver-->>API: Success
    API-->>DriverApp: Driver Online

    Note over Rider,Payment: 2. RIDE REQUEST
    Rider->>API: POST /trips/create<br/>(tripId, riderId, pickup, dropoff, driverId)
    API->>API: Validate request & Rate limit
    API->>Trip: CREATE_TRIP command
    
    Trip->>Driver: Get driver status
    Driver-->>Trip: Driver is ONLINE
    Trip->>Driver: Assign trip to driver
    Driver->>Driver: Update status to ON_TRIP<br/>Set activeTripId
    Driver-->>Geo: Event: trip.assigned
    Driver-->>Trip: Trip assigned
    Trip->>Trip: Create trip (status: ASSIGNED)
    Trip-->>Match: Event: trip.created
    Trip-->>API: Trip created
    API-->>Rider: Trip created successfully

    Note over Rider,Payment: 3. DRIVER PICKS UP RIDER
    DriverApp->>API: POST /trips/start<br/>(tripId)
    API->>Trip: START_TRIP command
    Trip->>Trip: Update trip status to STARTED<br/>Set startedAt timestamp
    Trip-->>API: Trip started
    API-->>DriverApp: Trip started
    API-->>Rider: Driver has started the trip

    Note over Rider,Payment: 4. TRIP IN PROGRESS
    loop Location Updates
        DriverApp->>API: POST /geo/update-location<br/>(driverId, lat, lng)
        API->>Geo: UPDATE_DRIVER_LOCATION command
        Geo->>Geo: Update driver location
        Geo-->>API: Location updated
    end

    Note over Rider,Payment: 5. TRIP COMPLETION
    DriverApp->>API: POST /trips/end<br/>(tripId, actualDropoffLocation)
    API->>Trip: END_TRIP command
    Trip->>Trip: Calculate distance (Haversine)<br/>Calculate duration
    Trip->>Trip: Update trip status to COMPLETED<br/>Set completedAt, distance, duration
    Trip->>Driver: Release trip from driver
    Driver->>Driver: Update status to ONLINE<br/>Clear activeTripId
    Driver-->>Geo: Event: trip.released
    Driver-->>Trip: Trip released
    Trip-->>Payment: Event: trip.completed<br/>(tripId, distance, duration)
    Trip-->>API: Trip completed
    API-->>DriverApp: Trip ended
    API-->>Rider: Trip completed

    Note over Rider,Payment: 6. PAYMENT PROCESSING
    Payment->>Payment: Receive trip.completed event
    Payment->>Payment: Calculate fare<br/>(base + distance + time + surge)
    Payment->>Payment: Create payment record<br/>(status: PENDING)
    
    Rider->>API: POST /payments/initiate<br/>(tripId, paymentMode)
    API->>Payment: INITIATE_PAYMENT command
    Payment->>Payment: Update payment status<br/>Process payment
    Payment->>Payment: Update payment status to SUCCESS
    Payment-->>Trip: Event: payment.completed
    Payment-->>API: Payment successful
    API-->>Rider: Payment completed

    Note over Rider,Payment: 7. COMPLETE
    Rider->>API: GET /trips/{tripId}
    API->>Trip: Get trip details
    Trip-->>API: Trip details with payment status
    API-->>Rider: Complete trip information
```

## Alternative Flow: Driver Matching (When driverId not provided)

```mermaid
sequenceDiagram
    participant Rider as Rider App
    participant API as API Gateway
    participant Match as Matching Service
    participant Geo as Geo Service
    participant Driver as Driver Service
    participant Trip as Trip Service

    Note over Rider,Trip: RIDE REQUEST WITH MATCHING
    Rider->>API: POST /matching/request-match<br/>(rideRequestId, lat, lng, radius)
    API->>Match: REQUEST_MATCH command
    
    Match->>Geo: Find nearby drivers<br/>(lat, lng, radius)
    Geo->>Geo: Query drivers within radius<br/>(using geospatial index)
    Geo-->>Match: List of nearby driver IDs
    
    loop For each driver
        Match->>Driver: Get driver status
        Driver-->>Match: Status (ONLINE/OFFLINE/ON_TRIP)
        alt Driver is ONLINE
            Match->>Match: Add to available drivers list
        end
    end
    
    Match->>Match: Sort by distance
    Match-->>API: Available drivers list
    API-->>Rider: Available drivers

    Rider->>API: POST /matching/finalize-match<br/>(matchingId)
    API->>Match: FINALIZE_MATCH command
    Match->>Match: Get selected driver from match
    Match->>Driver: Assign trip to driver
    Driver->>Driver: Update status to ON_TRIP
    Driver-->>Match: Trip assigned
    Match-->>API: Match finalized
    API-->>Rider: Driver assigned

    Note over Rider,Trip: Continue with trip creation...
    Rider->>API: POST /trips/create<br/>(with matched driverId)
    API->>Trip: CREATE_TRIP command
    Trip->>Trip: Create trip (status: ASSIGNED)
    Trip-->>API: Trip created
    API-->>Rider: Trip created
```

## Event-Driven Flow (Asynchronous Events)

```mermaid
graph TD
    A[Rider Requests Ride] --> B[Trip Service: Create Trip]
    B --> C[Driver Service: Assign Trip]
    C --> D[Driver Status: ONLINE → ON_TRIP]
    D --> E[Event: trip.assigned]
    E --> F[Geo Service: Remove from available pool]
    E --> G[Matching Service: Update match status]
    
    B --> H[Event: trip.created]
    H --> I[Matching Service: Process new trip]
    
    J[Driver Starts Trip] --> K[Trip Service: Start Trip]
    K --> L[Trip Status: ASSIGNED → STARTED]
    
    M[Driver Ends Trip] --> N[Trip Service: End Trip]
    N --> O[Calculate Distance & Duration]
    O --> P[Driver Service: Release Trip]
    P --> Q[Driver Status: ON_TRIP → ONLINE]
    Q --> R[Event: trip.released]
    R --> S[Geo Service: Add back to available pool]
    
    N --> T[Event: trip.completed]
    T --> U[Payment Service: Calculate Fare]
    U --> V[Payment Service: Create Payment]
    
    W[Rider Initiates Payment] --> X[Payment Service: Process Payment]
    X --> Y[Event: payment.completed]
    Y --> Z[Trip Service: Update trip with payment]
```

## Microservices Communication Flow

```mermaid
graph LR
    subgraph "API Gateway"
        AG[API Gateway]
    end
    
    subgraph "Core Services"
        IAM[IAM Service<br/>Auth & Users]
        TRIP[Trip Service<br/>Trip Lifecycle]
        DRIVER[Driver Service<br/>Driver State]
        MATCH[Matching Service<br/>Driver-Rider Match]
        GEO[Geo Service<br/>Location Services]
        PAY[Payment Service<br/>Fare & Payment]
    end
    
    subgraph "Message Broker"
        MQ[RabbitMQ]
    end
    
    AG -->|HTTP| IAM
    AG -->|Commands| TRIP
    AG -->|Commands| DRIVER
    AG -->|Commands| MATCH
    AG -->|Commands| GEO
    AG -->|Commands| PAY
    
    TRIP -->|Commands| DRIVER
    MATCH -->|Commands| DRIVER
    MATCH -->|Commands| GEO
    
    TRIP -.->|Events| MQ
    DRIVER -.->|Events| MQ
    PAY -.->|Events| MQ
    
    MQ -.->|Events| GEO
    MQ -.->|Events| PAY
    MQ -.->|Events| MATCH
```

## State Transitions

### Driver State Machine
```mermaid
stateDiagram-v2
    [*] --> OFFLINE
    OFFLINE --> ONLINE: goOnline()
    ONLINE --> OFFLINE: goOffline()
    ONLINE --> ON_TRIP: assignTrip()
    ON_TRIP --> ONLINE: releaseTrip()
    ON_TRIP --> ONLINE: tripCompleted()
```

### Trip State Machine
```mermaid
stateDiagram-v2
    [*] --> REQUESTED
    REQUESTED --> ASSIGNED: createTrip()
    REQUESTED --> CANCELLED: cancelTrip()
    ASSIGNED --> STARTED: startTrip()
    ASSIGNED --> CANCELLED: cancelTrip()
    STARTED --> COMPLETED: endTrip()
    COMPLETED --> [*]
    CANCELLED --> [*]
```

## Complete End-to-End Flow (Simplified)

```mermaid
flowchart TD
    Start([Rider Opens App]) --> Auth{Authenticated?}
    Auth -->|No| Login[Login/Register]
    Login --> Auth
    Auth -->|Yes| RequestRide[Request Ride]
    
    RequestRide --> FindDrivers[Find Nearby Drivers]
    FindDrivers --> MatchDriver[Match with Driver]
    MatchDriver --> AssignTrip[Assign Trip to Driver]
    AssignTrip --> DriverAccepts{Driver Accepts?}
    
    DriverAccepts -->|Yes| DriverPickup[Driver Picks Up Rider]
    DriverAccepts -->|No| FindDrivers
    
    DriverPickup --> TripStart[Trip Starts]
    TripStart --> InProgress[Trip In Progress<br/>Location Updates]
    InProgress --> TripEnd[Trip Ends]
    
    TripEnd --> CalculateFare[Calculate Fare]
    CalculateFare --> ProcessPayment[Process Payment]
    ProcessPayment --> PaymentSuccess{Payment Success?}
    
    PaymentSuccess -->|Yes| Complete[Trip Complete]
    PaymentSuccess -->|No| RetryPayment[Retry Payment]
    RetryPayment --> ProcessPayment
    
    Complete --> End([End])
    
    style Start fill:#e1f5ff
    style End fill:#c8e6c9
    style Complete fill:#c8e6c9
    style PaymentSuccess fill:#fff9c4
    style DriverAccepts fill:#fff9c4
```

## Key Interactions

### Synchronous (Request-Response)
- API Gateway → Services: Commands via RabbitMQ
- Trip Service → Driver Service: Get status, assign/release trip
- Matching Service → Driver Service: Check availability
- Matching Service → Geo Service: Find nearby drivers

### Asynchronous (Events)
- Driver Service → Geo Service: `driver.went_online`, `driver.went_offline`
- Trip Service → Payment Service: `trip.completed`
- Trip Service → Matching Service: `trip.created`
- Payment Service → Trip Service: `payment.completed`

## Error Handling & Rollback

```mermaid
sequenceDiagram
    participant Trip as Trip Service
    participant Driver as Driver Service
    participant DB as Database

    Trip->>Driver: Assign trip
    Driver->>DB: Update driver status
    Driver-->>Trip: Success
    
    Trip->>DB: Create trip
    alt Trip Creation Fails
        Trip->>Driver: Release trip (Rollback)
        Driver->>DB: Revert driver status
        Driver-->>Trip: Driver released
        Trip-->>Trip: Transaction rolled back
    end
```

## Notes

- **Synchronous Commands**: Used when immediate response is needed (API Gateway → Services)
- **Asynchronous Events**: Used for notifications and cross-service updates (Service → Service)
- **State Management**: Each service maintains its own state and publishes events on state changes
- **Idempotency**: Critical operations (trip creation, payment) support idempotency keys
- **Caching**: Driver status, city pricing, and nearby drivers are cached in Redis
- **Retry Logic**: All inter-service calls have retry logic (3 attempts, 1s delay)
- **Health Checks**: All services expose health check endpoints


