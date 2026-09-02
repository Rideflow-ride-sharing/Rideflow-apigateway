import { Controller, Post, Body, UseGuards, Get, Param, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { TripClientService } from '../../common/events/tripClient.service';
import { MatchingClientService } from '../../common/events/matchingClient.service';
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
    private readonly matchingClient: MatchingClientService,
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
      this.logger.log(`Getting trip details: ${tripId}`, 'API Gateway - getTrip');
      const response = await this.tripClient.sendCommand(commands.GET_TRIP, { tripId });
      this.logger.log(`Trip details fetched successfully: ${tripId}`, 'API Gateway - getTrip');
      return response;
    } catch (error) {
      this.logger.error(`Error in getting trip details: ${JSON.stringify(error)}`, error.stack, 'API Gateway - getTrip');
      throw error;
    }
  }

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @Throttle({ strict: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Create trip', description: 'Creates a new trip and initiates matching if no driver is provided' })
  @ApiResponse({ status: 200, description: 'Trip created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Trip already exists or driver has active trip' })
  @ApiHeader({ name: 'idempotency-key', required: true, description: 'Idempotency key for request deduplication' })
  async createTrip(@Req() req: any, @Body() createTripDto: CreateTripDto) {
    try {
      const tripId = `trip_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const riderId = req.user.userId;
      
      const payload = {
        ...createTripDto,
        tripId,
        riderId,
        idempotencyKey: req.headers['idempotency-key'],
      };

      this.logger.log(`Creating trip: ${JSON.stringify({ tripId, riderId })}`, 'API Gateway - createTrip');

      // 1. Create the trip (either directly assigned or REQUESTED state)
      const response = await this.tripClient.sendCommand(commands.CREATE_TRIP, payload);

      // 2. Trigger the background matching process asynchronously
      this.logger.log(`Triggering matching service asynchronously for trip ${tripId}...`, 'API Gateway - createTrip');
      
      // Fire-and-forget matching request
      this.matchingClient.sendCommand(commands.REQUEST_MATCH, {
        rideRequestId: tripId,
        latitude: createTripDto.pickupLocation.latitude,
        longitude: createTripDto.pickupLocation.longitude,
        radiusInMeters: Number(process.env.DEFAULT_MATCHING_RADIUS_METERS || 500),
        areaId: createTripDto.areaId,
        cityCode: createTripDto.cityCode,
        matchingMode: 'sequential',
      }).catch(err => {
        this.logger.error(`Failed to trigger async matching for trip ${tripId}: ${err.message}`, err.stack, 'API Gateway - createTrip');
      });

      this.logger.log(`Trip created successfully: ${tripId}`, 'API Gateway - createTrip');
      return response;
    } catch (error) {
      this.logger.error(`Error in creating trip: ${JSON.stringify(error)}`, error.stack, 'API Gateway - createTrip');
      throw error;
    }
  }

  @Post('start')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Start a trip', description: 'Marks a trip as started by the driver' })
  @ApiResponse({ status: 200, description: 'Trip started successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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
  @ApiOperation({ summary: 'End a trip', description: 'Marks a trip as completed' })
  @ApiResponse({ status: 200, description: 'Trip ended successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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
  @ApiOperation({ summary: 'Cancel a trip', description: 'Cancels an active or assigned trip' })
  @ApiResponse({ status: 200, description: 'Trip cancelled successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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




