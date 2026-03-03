import {
  Injectable,
  OnModuleDestroy,
  HttpException,
  HttpStatus,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { LoggerService } from '../logger/logger.service';
import { Queue } from '../constants';
import { lastValueFrom } from 'rxjs';
import { retry, catchError, timeout } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable()
export class DriverClientService implements OnModuleDestroy {
  private client: ClientProxy;

  constructor(private readonly logger: LoggerService) {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: Queue.DRIVER_SERVICE,
        queueOptions: {
          durable: false,
        },
      },
    });
  }

  async sendCommand(cmd: string, data: any) {

    this.logger.log(`Sending command: ${cmd}`, 'API Gateway - sendCommand');

    try {
      const response = await lastValueFrom(
        this.client.send({ cmd }, data).pipe(
          timeout(10000), // 10 second timeout
          retry({
            count: 3,
            delay: 1000, // Retry after 1 second
          }),
          catchError((error) => {
            this.logger.error(
              `Command failed after retries: ${cmd}`,
              error.stack,
              'API Gateway - sendCommand',
            );
            return throwError(() => error);
          }),
        ),
      );

      this.logger.log(`Command executed successfully: ${cmd}`, 'API Gateway - sendCommand');

      return response;
    } catch (error) {

      this.logger.error(`Failed to execute command: ${cmd}`, error.stack, 'API Gateway - sendCommand');

      // Handle RpcException from Driver Service microservice
      if (error.message && typeof error.message === 'object') {
        const rpcError = error.message;
        const statusCode = rpcError.statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
        const message = rpcError.message || 'Internal server error';

        // Convert RpcException to appropriate HTTP exception
        switch (statusCode) {
          case HttpStatus.CONFLICT:
            throw new ConflictException(message);
          case HttpStatus.NOT_FOUND:
            throw new NotFoundException(message);
          case HttpStatus.UNAUTHORIZED:
            throw new UnauthorizedException(message);
          case HttpStatus.BAD_REQUEST:
            throw new BadRequestException(message);
          default:
            throw new HttpException(message, statusCode);
        }
      }

      throw error;
    }
  }

  async onModuleDestroy() {
    await this.client.close();
  }
}


