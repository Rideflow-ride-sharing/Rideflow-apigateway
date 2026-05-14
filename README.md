# Rideflow-apigateway

Single entry point for all client requests. Handles JWT authentication, rate limiting, idempotency key validation, and request routing to the correct downstream microservice. No business logic lives here — it only validates, authenticates, and forwards.
