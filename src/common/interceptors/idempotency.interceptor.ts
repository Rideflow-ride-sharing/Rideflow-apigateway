import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['idempotency-key'] as string;

    // Only handle POST, PUT, PATCH
    if (!idempotencyKey || !['POST', 'PUT', 'PATCH'].includes(request.method)) {
      return next.handle();
    }

    const cacheKey = `idempotency:${idempotencyKey}`;

    // Check cache
    const cachedResponse = await this.cacheManager.get(cacheKey);
    if (cachedResponse) {
      // Return cached response immediately
      const response = context.switchToHttp().getResponse();
      return new Observable((observer) => {
        response.status(200).json(cachedResponse);
        observer.complete();
      });
    }

    // Process request and cache response
    return next.handle().pipe(
      tap(async (data) => {
        // Cache successful responses for 24 hours
        try {
          await this.cacheManager.set(cacheKey, data, 86400000);
        } catch (error) {
          // Ignore cache errors
        }
      }),
    );
  }
}

