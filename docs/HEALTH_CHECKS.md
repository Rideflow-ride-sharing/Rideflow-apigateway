# Health Check Endpoints - All Microservices

## Overview
All microservices now have health check endpoints accessible via HTTP. Each service runs as a hybrid application (HTTP + RabbitMQ microservice).

## Health Check Endpoints

Each microservice provides three health check endpoints:

### 1. Basic Health Check
**Endpoint**: `GET /health`
**Purpose**: Returns basic service status
**Response**:
```json
{
  "status": "up",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "service": "service-name",
  "environment": "development"
}
```

### 2. Readiness Check
**Endpoint**: `GET /health/ready`
**Purpose**: Checks if service is ready to accept traffic (database connection)
**Response**:
```json
{
  "status": "ready",
  "checks": {
    "database": "connected",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

### 3. Liveness Check
**Endpoint**: `GET /health/live`
**Purpose**: Checks if service is alive
**Response**:
```json
{
  "status": "alive",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

## Service Ports

Each service uses a different HTTP port for health checks:

| Service | Default Port | Environment Variable |
|---------|-------------|---------------------|
| driver-service | 3001 | `HTTP_PORT` |
| trip-service | 3002 | `HTTP_PORT` |
| matching-service | 3003 | `HTTP_PORT` |
| geo-service | 3004 | `HTTP_PORT` |
| payment-service | 3005 | `HTTP_PORT` |
| iam | 3006 | `HTTP_PORT` |

---

## Example Usage

### Check Driver Service Health
```bash
# Basic health
curl http://localhost:3001/health

# Readiness
curl http://localhost:3001/health/ready

# Liveness
curl http://localhost:3001/health/live
```

### Check Trip Service Health
```bash
curl http://localhost:3002/health
curl http://localhost:3002/health/ready
curl http://localhost:3002/health/live
```

### Check Matching Service Health
```bash
curl http://localhost:3003/health
curl http://localhost:3003/health/ready
curl http://localhost:3003/health/live
```

### Check Geo Service Health
```bash
curl http://localhost:3004/health
curl http://localhost:3004/health/ready
curl http://localhost:3004/health/live
```

### Check Payment Service Health
```bash
curl http://localhost:3005/health
curl http://localhost:3005/health/ready
curl http://localhost:3005/health/live
```

### Check IAM Service Health
```bash
curl http://localhost:3006/health
curl http://localhost:3006/health/ready
curl http://localhost:3006/health/live
```

---

## Kubernetes/Docker Integration

These endpoints are designed for Kubernetes liveness and readiness probes:

### Kubernetes Deployment Example
```yaml
livenessProbe:
  httpGet:
    path: /health/live
    port: 3001
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /health/ready
    port: 3001
  initialDelaySeconds: 5
  periodSeconds: 5
```

---

## Database Connection Status

The `/health/ready` endpoint checks MongoDB connection status:
- `connected` - Database is connected and ready
- `disconnected` - Database connection is not established
- `error` - Error checking database status

---

## Architecture Changes

### Before
- Services were pure microservices (RabbitMQ only)
- No HTTP endpoints available
- No health check capability

### After
- Services are hybrid applications (HTTP + RabbitMQ)
- HTTP server for health checks
- RabbitMQ microservice for business logic
- Both run simultaneously

---

## Files Modified

### Health Controllers Created:
- ✅ `driver-service/src/modules/health/health.controller.ts`
- ✅ `trip-service/src/modules/health/health.controller.ts`
- ✅ `matching-service/src/modules/health/health.controller.ts`
- ✅ `geo-service/src/modules/health/health.controller.ts`
- ✅ `payment-service/src/modules/health/health.controller.ts`
- ✅ `iam/src/modules/health/health.controller.ts`

### Main Files Updated:
- ✅ `driver-service/src/main.ts` - Converted to hybrid app
- ✅ `trip-service/src/main.ts` - Converted to hybrid app
- ✅ `matching-service/src/main.ts` - Converted to hybrid app
- ✅ `geo-service/src/main.ts` - Converted to hybrid app
- ✅ `payment-service/src/main.ts` - Converted to hybrid app
- ✅ `iam/src/main.ts` - Converted to hybrid app

### App Modules Updated:
- ✅ All `app.module.ts` files updated to include `HealthController`

---

## Testing

To test health checks, start each service and verify:

```bash
# Start driver-service
cd driver-service && npm run start:dev

# In another terminal, test health
curl http://localhost:3001/health
curl http://localhost:3001/health/ready
curl http://localhost:3001/health/live
```

---

## Notes

- Health checks do not require authentication
- All services maintain their RabbitMQ microservice functionality
- HTTP endpoints are only for health checks (not for business logic)
- Ports can be customized via `HTTP_PORT` environment variable
- Database connection check uses Mongoose connection state

---

## Status Codes

- **200 OK**: Service is healthy/ready/alive
- **503 Service Unavailable**: Service is not ready (database disconnected)

---

## Monitoring Integration

These endpoints can be integrated with:
- Prometheus (via metrics exporter)
- Grafana dashboards
- Kubernetes health probes
- Load balancer health checks
- CI/CD pipeline health checks


