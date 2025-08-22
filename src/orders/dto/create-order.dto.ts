import {
  ArrayMinSize,
  IsArray,
  IsBooleanString,
  IsEmail,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateOrderDto {
  @Type(() => Number)
  @IsLongitude()
  pickup_lng: number;

  @Type(() => Number)
  @IsLatitude()
  pickup_lat: number;

  @IsNotEmpty()
  @IsString()
  pickup_address: string;

  @IsLongitude()
  @Type(() => Number)
  dropoff_lng: number;

  @IsLatitude()
  @Type(() => Number)
  dropoff_lat: number;

  @IsNotEmpty()
  @IsString()
  dropoff_address: string;

  @IsBooleanString()
  is_receiver: 'true' | 'false';

  @ValidateIf((o) => o.is_receiver !== 'true')
  @IsNotEmpty()
  @IsString()
  receiver_name: string;

  @ValidateIf((o) => o.is_receiver !== 'true')
  @IsString()
  @IsPhoneNumber('NG')
  receiver_phone_number: string;

  @ValidateIf((o) => o.is_receiver !== 'true')
  @IsEmail()
  receiver_email: string;

  @IsUUID()
  load_type_id: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('all', { each: true })
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  load_sub_type_ids: string[];

  @IsUUID()
  truck_category_id: string;

  @IsUUID()
  truck_type_id: string;
}
