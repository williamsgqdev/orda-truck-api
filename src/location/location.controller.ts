import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { LocationService } from './location.service';
import { GetRouteDto } from './dto';
import { VerifyUserGuard } from 'src/common';
@UseGuards(VerifyUserGuard)
@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post('/route')
  getRoute(@Body() getRouteDto: GetRouteDto) {
    return this.locationService.getRoute(getRouteDto);
  }
}
