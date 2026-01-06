import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { MatchingClientService } from '../../common/events/matching-client.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { RequestMatchDto, DriverResponseDto, FinalizeMatchDto } from './dto';

@Controller('matching')
export class MatchingController {
  constructor(
    private readonly matchingClient: MatchingClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('request')
  @UseGuards(JwtAuthGuard)
  async requestMatch(@Body() requestMatchDto: RequestMatchDto) {
    try {

      this.logger.log(
        `Requesting match: ${JSON.stringify({ rideRequestId: requestMatchDto.rideRequestId, latitude: requestMatchDto.latitude, longitude: requestMatchDto.longitude })}`,
        'API Gateway - requestMatch',
      );

      const response = await this.matchingClient.sendCommand(commands.REQUEST_MATCH, requestMatchDto);

      this.logger.log(
        `Match request processed: ${response.data?.matchingId}`,
        'API Gateway - requestMatch',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in match request: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - requestMatch',
      );

      throw error;
    }
  }

  @Post('driver-response')
  @UseGuards(JwtAuthGuard)
  async driverResponse(@Body() driverResponseDto: DriverResponseDto) {
    try {

      this.logger.log(
        `Driver response: ${JSON.stringify(driverResponseDto)}`,
        'API Gateway - driverResponse',
      );

      const response = await this.matchingClient.sendCommand(commands.DRIVER_RESPONSE, driverResponseDto);

      this.logger.log(
        `Driver response processed: ${driverResponseDto.matchingId}`,
        'API Gateway - driverResponse',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in driver response: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - driverResponse',
      );

      throw error;
    }
  }

  @Post('finalize')
  @UseGuards(JwtAuthGuard)
  async finalizeMatch(@Body() finalizeMatchDto: FinalizeMatchDto) {
    try {

      this.logger.log(
        `Finalizing match: ${finalizeMatchDto.matchingId}`,
        'API Gateway - finalizeMatch',
      );

      const response = await this.matchingClient.sendCommand(commands.FINALIZE_MATCH, finalizeMatchDto);

      this.logger.log(
        `Match finalized: ${finalizeMatchDto.matchingId}`,
        'API Gateway - finalizeMatch',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in finalizing match: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - finalizeMatch',
      );

      throw error;
    }
  }
}



