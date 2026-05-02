import { Controller, Get } from '@nestjs/common';
import { RuntimeMetricsService } from '../services/runtime-metrics.service';

@Controller('observability')
export class ObservabilityController {
  constructor(private readonly metrics: RuntimeMetricsService) {}

  @Get('metrics')
  getMetrics() {
    return this.metrics.snapshot();
  }
}
