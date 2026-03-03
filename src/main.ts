import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(LoggerService);
  app.useLogger(logger);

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
