import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { TripClientService } from '../../common/events/trip-client.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { CreateTripDto, StartTripDto, EndTripDto, CancelTripDto } from './dto';

@Controller('trips')
export class TripController {
  constructor(
    private readonly tripClient: TripClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('create')
  @UseGuards(JwtAuthGuard)
  async createTrip(@Body() createTripDto: CreateTripDto) {
    try {

      this.logger.log(
        `Creating trip: ${JSON.stringify({ tripId: createTripDto.tripId, riderId: createTripDto.riderId, driverId: createTripDto.driverId })}`,
        'API Gateway - createTrip',
      );

      const response = await this.tripClient.sendCommand(commands.CREATE_TRIP, createTripDto);

      this.logger.log(
        `Trip created successfully: ${createTripDto.tripId}`,
        'API Gateway - createTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in creating trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - createTrip',
      );

      throw error;
    }
  }

  @Post('start')
  @UseGuards(JwtAuthGuard)
  async startTrip(@Body() startTripDto: StartTripDto) {
    try {

      this.logger.log(
        `Starting trip: ${startTripDto.tripId}`,
        'API Gateway - startTrip',
      );

      const response = await this.tripClient.sendCommand(commands.START_TRIP, startTripDto);

      this.logger.log(
        `Trip started successfully: ${startTripDto.tripId}`,
        'API Gateway - startTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in starting trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - startTrip',
      );

      throw error;
    }
  }

  @Post('end')
  @UseGuards(JwtAuthGuard)
  async endTrip(@Body() endTripDto: EndTripDto) {
    try {

      this.logger.log(
        `Ending trip: ${endTripDto.tripId}`,
        'API Gateway - endTrip',
      );

      const response = await this.tripClient.sendCommand(commands.END_TRIP, endTripDto);

      this.logger.log(
        `Trip ended successfully: ${endTripDto.tripId}`,
        'API Gateway - endTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in ending trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - endTrip',
      );

      throw error;
    }
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  async cancelTrip(@Body() cancelTripDto: CancelTripDto) {
    try {

      this.logger.log(
        `Cancelling trip: ${cancelTripDto.tripId}`,
        'API Gateway - cancelTrip',
      );

      const response = await this.tripClient.sendCommand(commands.CANCEL_TRIP, cancelTripDto);

      this.logger.log(
        `Trip cancelled successfully: ${cancelTripDto.tripId}`,
        'API Gateway - cancelTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in cancelling trip: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - cancelTrip',
      );

      throw error;
    }
  }
}



