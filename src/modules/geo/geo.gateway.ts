import { WebSocketGateway, SubscribeMessage, MessageBody, ConnectedSocket, WebSocketServer } from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { UseGuards, Logger } from '@nestjs/common';
import { GeoClientService } from '../../common/events/geoClient.service';
import { commands } from '../../common/constants/commands';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient } from 'redis';

@WebSocketGateway({ cors: true, namespace: '/geo' })
export class GeoGateway implements OnModuleInit, OnModuleDestroy {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GeoGateway.name);
  private redisSubscriber;

  constructor(private readonly geoClient: GeoClientService) {}

  async onModuleInit() {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      this.redisSubscriber = createClient({ url: redisUrl });
      
      this.redisSubscriber.on('error', (err) => this.logger.error('Redis Client Error', err));
      
      await this.redisSubscriber.connect();
      await this.redisSubscriber.subscribe('driver_location_stream', (message) => {
        try {
          const data = JSON.parse(message);
          // Broadcast to anyone in the /geo namespace listening for driver_location_update
          this.server.emit('driver_location_update', data);
        } catch (e) {
          this.logger.error(`Error parsing redis message: ${e.message}`);
        }
      });
      this.logger.log('Subscribed to Redis driver_location_stream');
    } catch (e) {
      this.logger.error(`Failed to connect Redis subscriber: ${e.message}`);
    }
  }

  async onModuleDestroy() {
    if (this.redisSubscriber) {
      await this.redisSubscriber.quit();
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('update_location')
  async handleLocationUpdate(
    @MessageBody() data: any, 
    @ConnectedSocket() client: Socket
  ) {
    try {
      const user = client.data.user;
      
      this.logger.log(
        `WebSocket location update received for driver: ${data.driverId || user?.sub}`,
        'GeoGateway - handleLocationUpdate',
      );

      // We send the exact same command to the Geo Service as the controller did
      await this.geoClient.sendCommand(commands.UPDATE_DRIVER_LOCATION, data);
    } catch (error) {
      this.logger.error(`Error processing location update: ${error.message}`);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('get_driver_location')
  async handleGetDriverLocation(
    @MessageBody() data: { driverId: string },
    @ConnectedSocket() client: Socket
  ) {
    try {
      this.logger.log(
        `WebSocket get location request received for driver: ${data.driverId}`,
        'GeoGateway - handleGetDriverLocation',
      );

      if (!data.driverId) {
        return { success: false, message: 'Driver ID is required' };
      }

      const response = await this.geoClient.sendCommand(commands.GET_DRIVER_LOCATION, { driverId: data.driverId });
      
      return response;
    } catch (error) {
      this.logger.error(`Error processing get location: ${error.message}`);
      return { success: false, message: 'Failed to get location' };
    }
  }
}
