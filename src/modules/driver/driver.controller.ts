import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { DriverClientService } from '../../common/events/driver-client.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import {
  GoOnlineDto,
  GoOfflineDto,
  AssignTripDto,
  ReleaseTripDto,
  DriverIdParamDto,
} from './dto';

@Controller('drivers')
export class DriverController {
  constructor(
    private readonly driverClient: DriverClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('go-online')
  @UseGuards(JwtAuthGuard)
  async goOnline(@Body() goOnlineDto: GoOnlineDto) {
    try {

      this.logger.log(
        `Driver going online request: ${JSON.stringify({ driverId: goOnlineDto.driverId, vehicleType: goOnlineDto.vehicleType })}`,
        'API Gateway - goOnline',
      );

      const response = await this.driverClient.sendCommand(commands.DRIVER_GO_ONLINE, goOnlineDto);

      this.logger.log(
        `Driver went online successfully: ${goOnlineDto.driverId}`,
        'API Gateway - goOnline',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in driver going online: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - goOnline',
      );

      throw error;
    }
  }

  @Post('go-offline')
  @UseGuards(JwtAuthGuard)
  async goOffline(@Body() goOfflineDto: GoOfflineDto) {
    try {

      this.logger.log(
        `Driver going offline request: ${JSON.stringify({ driverId: goOfflineDto.driverId })}`,
        'API Gateway - goOffline',
      );

      const response = await this.driverClient.sendCommand(commands.DRIVER_GO_OFFLINE, goOfflineDto);

      this.logger.log(
        `Driver went offline successfully: ${goOfflineDto.driverId}`,
        'API Gateway - goOffline',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in driver going offline: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - goOffline',
      );

      throw error;
    }
  }

  @Get(':driverId/status')
  @UseGuards(JwtAuthGuard)
  async getStatus(@Param() params: DriverIdParamDto) {
    try {

      this.logger.log(
        `Getting driver status: ${params.driverId}`,
        'API Gateway - getStatus',
      );

      const response = await this.driverClient.sendCommand(commands.DRIVER_GET_STATUS, {
        driverId: params.driverId,
      });

      this.logger.log(
        `Driver status fetched successfully: ${params.driverId}`,
        'API Gateway - getStatus',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in getting driver status: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - getStatus',
      );

      throw error;
    }
  }

  @Post('assign-trip')
  @UseGuards(JwtAuthGuard)
  async assignTrip(@Body() assignTripDto: AssignTripDto) {
    try {

      this.logger.log(
        `Assigning trip request: ${JSON.stringify({ driverId: assignTripDto.driverId, tripId: assignTripDto.tripId })}`,
        'API Gateway - assignTrip',
      );

      const response = await this.driverClient.sendCommand(commands.DRIVER_ASSIGN_TRIP, assignTripDto);

      this.logger.log(
        `Trip assigned successfully: ${assignTripDto.tripId} to driver ${assignTripDto.driverId}`,
        'API Gateway - assignTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in assigning trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - assignTrip',
      );

      throw error;
    }
  }

  @Post('release-trip')
  @UseGuards(JwtAuthGuard)
  async releaseTrip(@Body() releaseTripDto: ReleaseTripDto) {
    try {

      this.logger.log(
        `Releasing trip request: ${JSON.stringify({ driverId: releaseTripDto.driverId })}`,
        'API Gateway - releaseTrip',
      );

      const response = await this.driverClient.sendCommand(commands.DRIVER_RELEASE_TRIP, releaseTripDto);

      this.logger.log(
        `Trip released successfully from driver ${releaseTripDto.driverId}`,
        'API Gateway - releaseTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in releasing trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - releaseTrip',
      );

      throw error;
    }
  }
}

