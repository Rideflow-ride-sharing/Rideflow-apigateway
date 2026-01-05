import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => {
        // If response already has the structure from IAM (data, message), use it
        if (data && typeof data === 'object' && 'data' in data && 'message' in data) {
          return {
            success: true,
            statusCode: response.statusCode || 200,
            message: data.message || 'Request processed successfully',
            data: data.data,
            timestamp: new Date().toISOString(),
          };
        }

        // If response is already in the correct format, return as is
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        // Default transformation for other responses
        return {
          success: true,
          statusCode: response.statusCode || 200,
          message: 'Request processed successfully',
          data: data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}

