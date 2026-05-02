import { Controller, Post, Body, UseGuards, Get, Param } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { TripClientService } from '../../common/events/tripClient.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { CreateTripDto, StartTripDto, EndTripDto, CancelTripDto } from './dto';

@ApiTags('Trips')
@ApiBearerAuth('JWT-auth')
@Controller('trips')
export class TripController {
  constructor(
    private readonly tripClient: TripClientService,
    private readonly logger: LoggerService,
  ) {}

  @Get(':tripId')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Get trip by ID', description: 'Retrieves trip details by tripId' })
  @ApiResponse({ status: 200, description: 'Trip details retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async getTrip(@Param('tripId') tripId: string) {
    try {

      this.logger.log(
        `Getting trip details: ${tripId}`,
        'API Gateway - getTrip',
      );

      const response = await this.tripClient.sendCommand(commands.GET_TRIP, { tripId });

      this.logger.log(
        `Trip details fetched successfully: ${tripId}`,
        'API Gateway - getTrip',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in getting trip details: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - getTrip',
      );

      throw error;
    }
  }

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @Throttle({ strict: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Create trip', description: 'Creates a new trip and assigns it to a driver' })
  @ApiResponse({ status: 200, description: 'Trip created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Trip already exists or driver has active trip' })
  @ApiHeader({ name: 'idempotency-key', required: true, description: 'Idempotency key for request deduplication' })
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




