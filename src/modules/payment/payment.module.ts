import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { LoggerService } from '../../common/logger/logger.service';
import { EventsModule } from '../../common/events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [PaymentController],
  providers: [LoggerService],
})
export class PaymentModule {}





