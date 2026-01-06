import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PaymentClientService } from '../../common/events/payment-client.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { CalculateFareDto, InitiatePaymentDto, CompletePaymentDto } from './dto';

@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentClient: PaymentClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('calculate-fare')
  @UseGuards(JwtAuthGuard)
  async calculateFare(@Body() calculateFareDto: CalculateFareDto) {
    try {

      this.logger.log(
        `Calculating fare: ${JSON.stringify({ tripId: calculateFareDto.tripId, distanceInKm: calculateFareDto.distanceInKm, durationInMinutes: calculateFareDto.durationInMinutes })}`,
        'API Gateway - calculateFare',
      );

      const response = await this.paymentClient.sendCommand(commands.CALCULATE_FARE, calculateFareDto);

      this.logger.log(
        `Fare calculated successfully: ${response.data?.fareAmount} for trip ${calculateFareDto.tripId}`,
        'API Gateway - calculateFare',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in calculating fare: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - calculateFare',
      );

      throw error;
    }
  }

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  async initiatePayment(@Body() initiatePaymentDto: InitiatePaymentDto) {
    try {

      this.logger.log(
        `Initiating payment: ${JSON.stringify({ tripId: initiatePaymentDto.tripId, paymentMode: initiatePaymentDto.paymentMode })}`,
        'API Gateway - initiatePayment',
      );

      const response = await this.paymentClient.sendCommand(commands.INITIATE_PAYMENT, initiatePaymentDto);

      this.logger.log(
        `Payment initiated successfully: ${response.data?.paymentId}`,
        'API Gateway - initiatePayment',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in initiating payment: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - initiatePayment',
      );

      throw error;
    }
  }

  @Post('complete')
  @UseGuards(JwtAuthGuard)
  async completePayment(@Body() completePaymentDto: CompletePaymentDto) {
    try {

      this.logger.log(
        `Completing payment: ${completePaymentDto.tripId}`,
        'API Gateway - completePayment',
      );

      const response = await this.paymentClient.sendCommand(commands.COMPLETE_PAYMENT, completePaymentDto);

      this.logger.log(
        `Payment completed successfully: ${response.data?.paymentId}`,
        'API Gateway - completePayment',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in completing payment: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - completePayment',
      );

      throw error;
    }
  }
}



