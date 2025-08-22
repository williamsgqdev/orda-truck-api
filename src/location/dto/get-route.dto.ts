import { IsLatitude, IsLongitude } from 'class-validator';

export class GetRouteDto {
  @IsLatitude()
  origin_lat: number;

  @IsLongitude()
  origin_lng: number;

  @IsLatitude()
  destination_lat: number;

  @IsLongitude()
  destination_lng: number;
}
