import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RuntimeMetricsService } from '../services/runtime-metrics.service';

@ApiTags('Observability')
@Controller('observability')
export class ObservabilityController {
  constructor(private readonly metrics: RuntimeMetricsService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get runtime metrics', description: 'Returns various runtime metrics of the service' })
  @ApiResponse({ status: 200, description: 'Metrics retrieved successfully' })
  getMetrics() {
    return this.metrics.snapshot();
  }
}
