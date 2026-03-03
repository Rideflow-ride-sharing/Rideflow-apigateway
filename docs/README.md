# Uber-like Ride-Sharing Platform - Microservices Architecture

## Overview

This is a microservices-based ride-sharing platform similar to Uber, built with NestJS and RabbitMQ. The system consists of multiple independent services that communicate via message queues and events, providing a scalable and resilient architecture.

## Architecture

The platform follows a **microservices architecture** with the following services:

### Core Services

1. **API Gateway** - Single entry point for all client requests
2. **IAM Service** - User authentication and identity management
3. **Driver Service** - Driver state and availability management
4. **Trip Service** - Trip lifecycle management
5. **Matching Service** - Driver-rider matching
6. **Geo Service** - Location-based services
7. **Payment Service** - Fare calculation and payment processing

## Communication Patterns

### Synchronous Communication
- **API Gateway → Services**: Request-response pattern via RabbitMQ commands
- Used when immediate response is needed (HTTP API responses)

### Asynchronous Communication
- **Service → Service**: Event-driven pattern via RabbitMQ events
- Used for notifications and cross-service updates (fire-and-forget)

## System Flow

### Typical Ride Flow

1. **User Registration/Login** (IAM Service)
   - Rider or driver creates account
   - Receives JWT token for authentication

2. **Driver Goes Online** (Driver Service)
   - Driver opens app and goes online
   - Geo service is notified (event)

3. **Rider Requests Ride** (Trip Service)
   - Rider creates trip request
   - Matching service finds nearby drivers

4. **Driver Matching** (Matching Service)
   - Finds available drivers near rider
   - Verifies driver availability
   - Assigns driver to trip

5. **Trip Execution** (Trip Service)
   - Driver picks up rider (trip starts)
   - Trip progresses with location updates
   - Trip ends at destination

6. **Payment Processing** (Payment Service)
   - Fare is calculated automatically
   - Payment is processed
   - Trip status updated

## Technology Stack

- **Framework**: NestJS
- **Message Broker**: RabbitMQ
- **Database**: MongoDB
- **Cache**: Redis
- **Authentication**: JWT
- **API Documentation**: Swagger/OpenAPI

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB
- RabbitMQ
- Redis (optional, for caching)

### Environment Setup

Each service has its own `.env` file. See individual service READMEs for required environment variables.

### Running Services

```bash
# Start each service
cd api-gateway && npm install && npm run start:dev
cd driver-service && npm install && npm run start:dev
cd trip-service && npm install && npm run start:dev
cd matching-service && npm install && npm run start:dev
cd geo-service && npm install && npm run start:dev
cd payment-service && npm install && npm run start:dev
cd iam && npm install && npm run start:dev
```

### Service Ports

- API Gateway: 3000
- Driver Service: 3001
- Trip Service: 3002
- Matching Service: 3003
- Geo Service: 3004
- Payment Service: 3005
- IAM Service: 3006

## API Documentation

Once the API Gateway is running, access Swagger documentation at:
- **Swagger UI**: http://localhost:3000/api
- **OpenAPI JSON**: http://localhost:3000/api-json

## Health Checks

All services provide health check endpoints:
- `GET /health` - Basic health status
- `GET /health/ready` - Readiness check
- `GET /health/live` - Liveness check

## Features

- ✅ Microservices architecture
- ✅ Event-driven communication
- ✅ JWT authentication
- ✅ Rate limiting
- ✅ Redis caching
- ✅ Idempotency support
- ✅ Swagger API documentation
- ✅ Health checks
- ✅ Input validation
- ✅ Database indexing
- ✅ Retry logic for service calls

## Service Documentation

Each service has its own README.md file with detailed information:
- [API Gateway](./api-gateway/README.md)
- [Driver Service](./driver-service/README.md)
- [Trip Service](./trip-service/README.md)
- [Matching Service](./matching-service/README.md)
- [Geo Service](./geo-service/README.md)
- [Payment Service](./payment-service/README.md)
- [IAM Service](./iam/README.md)

## Architecture Documentation

- [Event-Driven Architecture](./EVENT_DRIVEN_ARCHITECTURE.md) - Event communication patterns
- [Health Checks](./HEALTH_CHECKS.md) - Health check endpoints
- [Improvements Implemented](./IMPROVEMENTS_IMPLEMENTED.md) - Feature improvements

## License

UNLICENSED


