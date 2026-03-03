import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { GeoClientService } from '../../common/events/geoClient.service';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { commands } from '../../common/constants/commands';
import { UpdateLocationDto, FindNearbyDto } from './dto';

@Controller('geo')
export class GeoController {
  constructor(
    private readonly geoClient: GeoClientService,
    private readonly logger: LoggerService,
  ) {}

  @Post('update-location')
  @UseGuards(JwtAuthGuard)
  async updateLocation(@Body() updateLocationDto: UpdateLocationDto) {
    try {

      this.logger.log(
        `Updating driver location request: ${JSON.stringify({ driverId: updateLocationDto.driverId, latitude: updateLocationDto.latitude, longitude: updateLocationDto.longitude })}`,
        'API Gateway - updateLocation',
      );

      const response = await this.geoClient.sendCommand(commands.UPDATE_DRIVER_LOCATION, updateLocationDto);

      this.logger.log(
        `Driver location updated successfully: ${updateLocationDto.driverId}`,
        'API Gateway - updateLocation',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in updating driver location: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - updateLocation',
      );

      throw error;
    }
  }

  @Post('find-nearby')
  @UseGuards(JwtAuthGuard)
  async findNearby(@Body() findNearbyDto: FindNearbyDto) {
    try {

      this.logger.log(
        `Finding nearby drivers request: ${JSON.stringify({ latitude: findNearbyDto.latitude, longitude: findNearbyDto.longitude, radiusInMeters: findNearbyDto.radiusInMeters })}`,
        'API Gateway - findNearby',
      );

      const response = await this.geoClient.sendCommand(commands.FIND_NEARBY_DRIVERS, findNearbyDto);

      this.logger.log(
        `Nearby drivers found successfully: ${response.data?.length || 0} drivers`,
        'API Gateway - findNearby',
      );

      return response;
    } catch (error) {

      this.logger.error(
        `Error in finding nearby drivers: ${JSON.stringify(error)}`,
        error.stack,
        'API Gateway - findNearby',
      );

      throw error;
    }
  }
}




