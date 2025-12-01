import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { LoggerService } from '../logger/logger.service';
import { Queue } from '../constants';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class IamClientService implements OnModuleDestroy {
  private client: ClientProxy;

  constructor(private readonly logger: LoggerService) {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: Queue.IAM,
        queueOptions: {
          durable: false,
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
      this.logger.error(`Failed to execute command: ${cmd}`, error.stack, 'API Gateway - sendCommand');
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.client.close();
  }
}

