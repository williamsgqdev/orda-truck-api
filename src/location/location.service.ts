import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { UtilService } from 'src/common';
import { GetRouteDto } from './dto';
import { IComputeRouteResponse } from './interfaces';

@Injectable()
export class LocationService {
  private instance: AxiosInstance;
  constructor(
    private readonly configService: ConfigService,
    private readonly utilService: UtilService,
  ) {
    this.instance = axios.create({
      baseURL: 'https://routes.googleapis.com',
      headers: {
        'X-Goog-Api-Key': configService.get('MAP_API_KEY'),
        'Content-Type': 'application/json',
      },
    });
  }

  async getRoute(getRouteDto: GetRouteDto) {
    const route = await this.computeRoute(getRouteDto);
    const price =
      this.configService.get('CHARGE_PER_KM') * (route.distanceMeters / 1000);
    if (!route)
      throw new InternalServerErrorException('Oops something went wrong');
    return this.utilService.customResponse('Details', { ...route, price });
  }

  async computeRoute(getRouteDto: GetRouteDto) {
    const { origin_lat, origin_lng, destination_lat, destination_lng } =
      getRouteDto;
    this.instance.defaults.headers.common['X-Goog-FieldMask'] =
      'routes.distanceMeters,routes.duration,routes.polyline,routes.staticDuration';
    const payload = {
      origin: {
        location: { latLng: { latitude: origin_lat, longitude: origin_lng } },
      },
      destination: {
        location: {
          latLng: { latitude: destination_lat, longitude: destination_lng },
        },
      },
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
      computeAlternativeRoutes: false,
      languageCode: 'en-US',
      routeModifiers: {
        avoidTolls: false,
        avoidHighways: false,
        avoidFerries: true,
      },
      units: 'METRIC',
    };

    try {
      const response = await this.instance.post(
        '/directions/v2:computeRoutes',
        payload,
      );

      console.dir({ response }, 10);

      return response.data.routes[0] as IComputeRouteResponse;
    } catch (error) {
      console.dir({ error: error.response.data.error });
      return null;
    }
  }

  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
