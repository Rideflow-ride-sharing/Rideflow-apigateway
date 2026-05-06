# RideFlow — API Gateway

## Overview
The API Gateway is the single entry point for all client requests in the RideFlow ride-hailing platform. It acts as a reverse proxy that routes requests to the appropriate microservices and handles cross-cutting concerns like authentication, rate limiting, and request validation.

## Role in the System
The API Gateway serves as the **front door** of the entire platform, managing:
- **Request Routing**: Directs incoming HTTP requests to the appropriate microservice
- **Authentication & Authorization**: Validates JWT tokens and ensures only authorized users can access protected endpoints
- **Rate Limiting**: Protects services from abuse by limiting the number of requests per user/IP
- **Request Validation**: Validates and sanitizes incoming data before forwarding to services
- **Response Transformation**: Standardizes API responses across all services
- **API Documentation**: Provides Swagger/OpenAPI documentation for all endpoints

## Key Responsibilities
### User Management
- User registration and authentication
- Driver signup and profile management
- JWT token generation and validation

### Driver Operations
- Driver going online/offline
- Driver status checks
- Trip assignment and release

### Trip Management
- Trip creation, starting, ending, and cancellation
- Trip status tracking

### Matching & Geo Services
- Finding nearby drivers
- Driver-rider matching requests

### Payment Processing
- Fare calculation
- Payment initiation and completion

## Service Interactions
The API Gateway communicates with all microservices via RabbitMQ:
- **IAM Service**: User authentication and management
- **Driver Service**: Driver state management
- **Trip Service**: Trip lifecycle management
- **Matching Service**: Driver-rider matching
- **Geo Service**: Location-based services
- **Payment Service**: Payment processing

## API Endpoints
All endpoints are documented via Swagger UI at `/api` when the service is running.

## Environment Variables
- `PORT`: HTTP server port (default: 3000)
- `JWT_SECRET`: Secret key for JWT token signing
- `JWT_EXPIRES_IN`: JWT token expiration time
- `RABBITMQ_URL`: RabbitMQ connection URL
- `REDIS_URL`: Redis connection URL for caching
- `RATE_LIMIT_TTL`: Rate limiting time window
- `RATE_LIMIT_MAX`: Maximum requests per time window

## Health Check
- `GET /health` - Basic health status
- `GET /health/ready` - Readiness check
- `GET /health/live` - Liveness check
