import { Controller, Post, Body, UseGuards, Param } from '@nestjs/common';
import { MatchingClientService } from '../../common/events/matchingClient.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { commands } from '../../common/constants/commands';

import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Matching')
@ApiBearerAuth('JWT-auth')
@Controller('matching')
export class MatchingController {
  constructor(
    private readonly matchingClient: MatchingClientService,
    private readonly logger: LoggerService,
  ) {}


  @Post('offers/:offerId/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DRIVER')
  @ApiOperation({ summary: 'Accept offer', description: 'Driver accepts a ride offer' })
  @ApiResponse({ status: 200, description: 'Offer accepted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async acceptOffer(@Param('offerId') offerId: string) {
    try {
      this.logger.log(`Accepting offer: ${offerId}`, 'API Gateway - acceptOffer');
      const response = await this.matchingClient.sendCommand(commands.ACCEPT_OFFER, { offerId });
      this.logger.log(`Offer accepted: ${offerId}`, 'API Gateway - acceptOffer');
      return response;
    } catch (error) {
      this.logger.error(`Error in accepting offer: ${JSON.stringify(error)}`, error.stack, 'API Gateway - acceptOffer');
      throw error;
    }
  }

  @Post('offers/:offerId/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DRIVER')
  @ApiOperation({ summary: 'Reject offer', description: 'Driver rejects a ride offer' })
  @ApiResponse({ status: 200, description: 'Offer rejected successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async rejectOffer(@Param('offerId') offerId: string) {
    try {
      this.logger.log(`Rejecting offer: ${offerId}`, 'API Gateway - rejectOffer');
      const response = await this.matchingClient.sendCommand(commands.REJECT_OFFER, { offerId });
      this.logger.log(`Offer rejected: ${offerId}`, 'API Gateway - rejectOffer');
      return response;
    } catch (error) {
      this.logger.error(`Error in rejecting offer: ${JSON.stringify(error)}`, error.stack, 'API Gateway - rejectOffer');
      throw error;
    }
  }
}




