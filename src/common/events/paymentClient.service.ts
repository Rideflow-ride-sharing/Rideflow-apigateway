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

@Injectable()
export class PaymentClientService implements OnModuleDestroy {
  private client: ClientProxy;

  constructor(private readonly logger: LoggerService) {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: Queue.PAYMENT_SERVICE,
        queueOptions: {
          durable: false,
          arguments: {
            'x-dead-letter-exchange': process.env.RMQ_DLX_EXCHANGE || 'uber.dlx',
            'x-dead-letter-routing-key': process.env.RMQ_DLX_PAYMENT_ROUTING_KEY || 'payment_service.dlq',
          },
        },
      },
    });
  }

  async sendCommand(cmd: string, data: any) {

    this.logger.log(`Sending command: ${cmd}`, 'API Gateway - sendCommand');

    try {
      const response = await lastValueFrom(this.client.send({ cmd }, data));

      this.logger.log(`Command executed successfully: ${cmd}`, 'API Gateway - sendCommand');

      return response;
    } catch (error) {

      this.logger.error(
        `Failed to execute command: ${cmd}. Error: ${error.message || JSON.stringify(error)}`,
        error.stack,
        'API Gateway - sendCommand',
      );

      // Handle RpcException from Payment Service microservice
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

      // If error is a string or has a message property
      if (typeof error.message === 'string') {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      throw error;
    }
  }

  async onModuleDestroy() {
    await this.client.close();
  }
}


