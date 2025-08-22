import {
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsPositive,
  IsUUID,
} from 'class-validator';

export enum OrderLocationAction {
  pick_up = 'pick_up',
  drop_off = 'drop_off',
}

export class DriversLocationDto {
  @IsLatitude()
  lat: number;

  @IsLongitude()
  lng: number;
}

export class NearbyDriversDto {
  @IsLatitude()
  lat: number;

  @IsLongitude()
  lng: number;

  @IsPositive()
  @IsNumber()
  radiusKm: number;
}

export class OrderDriverLocation {
  @IsUUID()
  order_id: string;

  @IsLatitude()
  lat: number;

  @IsLongitude()
  lng: number;

  @IsEnum(OrderLocationAction)
  action: OrderLocationAction;
}

export class JoinOrderRoomDto {
  @IsUUID()
  order_id: string;
}
