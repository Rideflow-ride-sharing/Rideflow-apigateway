import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user/user.module';
import { DriverModule } from './modules/driver/driver.module';
import { GeoModule } from './modules/geo/geo.module';
import { MatchingModule } from './modules/matching/matching.module';
import { TripModule } from './modules/trip/trip.module';
import { PaymentModule } from './modules/payment/payment.module';
import { AuthModule } from './modules/auth/auth.module';
import { LoggerService } from './common/logger/logger.service';
import { getThrottlerConfig } from './common/config/throttler.config';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
import { RuntimeMetricsService } from './common/services/runtime-metrics.service';
import { ObservabilityController } from './common/controllers/observability.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '24h';
        return {
          secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
          signOptions: {
            expiresIn: expiresIn as any,
          },
        };
      },
      inject: [ConfigService],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getThrottlerConfig,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
        const store = await redisStore({
          url: redisUrl,
        });
        return {
          store: store as any, // Type compatibility workaround for cache-manager v5
          ttl: 3600, // Default TTL: 1 hour
        };
      },
      inject: [ConfigService],
    }),
    UserModule,
    DriverModule,
    GeoModule,
    MatchingModule,
    TripModule,
    PaymentModule,
    AuthModule,
  ],
  controllers: [AppController, ObservabilityController],
  providers: [
    AppService,
    LoggerService,
    RuntimeMetricsService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: IdempotencyInterceptor,
    },
  ],
})
export class AppModule {}
