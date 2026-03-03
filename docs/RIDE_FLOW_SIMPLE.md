# Simple Ride Flow - Step by Step

## Complete Ride Journey

### Phase 1: Setup & Authentication
1. **Rider Login**
   - Rider authenticates via IAM Service
   - Receives JWT token

2. **Driver Goes Online**
   - Driver opens app and goes online
   - Driver Service updates status to ONLINE
   - Geo Service is notified (event) and adds driver to available pool

### Phase 2: Ride Request
3. **Rider Requests Ride**
   - Rider sends: pickup location, dropoff location
   - API Gateway validates request
   - Trip Service creates trip (status: REQUESTED)

4. **Find Available Driver**
   - Matching Service queries Geo Service for nearby drivers
   - Matching Service checks driver availability via Driver Service
   - Returns list of available drivers

5. **Match Driver**
   - Rider selects driver (or system auto-assigns)
   - Matching Service finalizes match
   - Driver Service assigns trip (driver status: ONLINE → ON_TRIP)
   - Trip Service updates trip (status: ASSIGNED)

### Phase 3: Trip Execution
6. **Driver Picks Up Rider**
   - Driver arrives at pickup location
   - Driver starts trip via app
   - Trip Service updates trip (status: STARTED)
   - Trip tracking begins

7. **Trip In Progress**
   - Driver's location is updated continuously
   - Geo Service stores location updates
   - Distance and duration are tracked

8. **Trip Completion**
   - Driver arrives at dropoff location
   - Driver ends trip
   - Trip Service:
     - Calculates distance (Haversine formula)
     - Calculates duration
     - Updates trip (status: COMPLETED)
   - Driver Service releases trip (status: ON_TRIP → ONLINE)
   - Payment Service receives event and calculates fare

### Phase 4: Payment
9. **Fare Calculation**
   - Payment Service calculates fare:
     - Base fare
     - Distance fare (km × rate)
     - Time fare (minutes × rate)
     - Surge multiplier (if applicable)
   - Total fare is determined

10. **Payment Processing**
    - Rider initiates payment
    - Payment Service processes payment
    - Payment status updated to SUCCESS
    - Trip Service is notified (event)

### Phase 5: Completion
11. **Trip Complete**
    - All data is stored
    - Driver is available for next ride
    - Rider can view trip history

---

## Visual Flow

```
┌─────────────┐
│ Rider App   │
└──────┬──────┘
       │
       │ 1. Login
       ▼
┌─────────────┐
│ IAM Service │ ──► JWT Token
└─────────────┘
       │
       │ 2. Request Ride
       ▼
┌─────────────┐     ┌──────────────┐
│ Trip Service│────►│ Matching Svc │
└──────┬──────┘     └──────┬───────┘
       │                   │
       │                   │ 3. Find Drivers
       │                   ▼
       │            ┌─────────────┐
       │            │ Geo Service │
       │            └──────┬───────┘
       │                   │
       │                   │ 4. Check Availability
       │                   ▼
       │            ┌─────────────┐
       │            │Driver Service│
       │            └──────┬───────┘
       │                   │
       │                   │ 5. Assign Trip
       │                   ▼
       │            ┌─────────────┐
       │            │ Trip Service│
       │            └─────────────┘
       │
       │ 6. Start Trip
       ▼
┌─────────────┐
│ Trip Service│ ──► Status: STARTED
└─────────────┘
       │
       │ 7. End Trip
       ▼
┌─────────────┐     ┌─────────────┐
│ Trip Service│────►│Payment Svc │
└─────────────┘     └─────────────┘
       │                   │
       │                   │ 8. Calculate Fare
       │                   ▼
       │            ┌─────────────┐
       │            │Payment Svc │
       │            └─────────────┘
       │
       │ 9. Process Payment
       ▼
┌─────────────┐
│ Complete    │
└─────────────┘
```


