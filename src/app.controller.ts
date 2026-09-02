import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health check', description: 'Simple Hello World health check endpoint' })
  @ApiResponse({ status: 200, description: 'Hello world message' })
  getHello(): string {
    return this.appService.getHello();
  }
}
