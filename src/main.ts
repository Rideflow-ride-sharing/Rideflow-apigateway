import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { RuntimeMetricsService } from './common/services/runtime-metrics.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(LoggerService);
  const runtimeMetrics = app.get(RuntimeMetricsService);
  app.useLogger(logger);

  // Correlation-id + replay-window guard + request latency metrics
  app.use((req: any, res: any, next: any) => {
    const start = Date.now();
    const correlationId = req.headers['x-correlation-id'] || randomUUID();
    res.setHeader('x-correlation-id', correlationId);
    req.correlationId = correlationId;

    const mutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    const timestampHeader = req.headers['x-request-timestamp'];
    if (mutation && timestampHeader) {
      const ts = Number(timestampHeader);
      const skewMs = Number(process.env.REQUEST_TIMESTAMP_SKEW_MS || 300000); // 5 mins
      if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > skewMs) {
        return res.status(400).json({
          message: 'Request timestamp outside allowed replay window',
          correlationId,
        });
      }
    }

    res.on('finish', () => {
      runtimeMetrics.recordRequest(
        req.method,
        req.route?.path || req.path || 'unknown',
        res.statusCode,
        Date.now() - start,
      );
    });
    next();
  });

  // CORS configuration - enable early and allow all origins in development
  const isDevelopment = process.env.NODE_ENV !== 'production';
  app.enableCors({
    origin: isDevelopment 
      ? true // Allow all origins in development
      : (process.env.FRONTEND_ORIGIN || 'http://localhost:8080'),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type, Authorization, idempotency-key, x-request-timestamp, x-correlation-id, Accept',
    exposedHeaders: 'idempotency-key, x-correlation-id',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Swagger/OpenAPI Documentation
  const config = new DocumentBuilder()
    .setTitle('Uber Backend API')
    .setDescription('Uber-like ride-sharing platform API documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Users', 'User management and authentication endpoints')
    .addTag('Drivers', 'Driver state management endpoints')
    .addTag('Trips', 'Trip lifecycle management endpoints')
    .addTag('Matching', 'Driver-rider matching endpoints')
    .addTag('Geo', 'Geolocation and nearby driver search endpoints')
    .addTag('Payments', 'Payment processing and fare calculation endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  logger.log('Swagger documentation available at /api', 'API Gateway - bootstrap');

  // Apply validation pipe globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Apply response transformation interceptor globally
  app.useGlobalInterceptors(new TransformInterceptor());

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`Application is running on: ${await app.getUrl()}`, 'API Gateway - bootstrap');
  logger.log(`Swagger UI available at: ${await app.getUrl()}/api`, 'API Gateway - bootstrap');
}
bootstrap();
