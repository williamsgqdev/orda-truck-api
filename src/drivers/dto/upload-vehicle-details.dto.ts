import {
  IsNotEmpty,
  IsNumberString,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

/**
 * TODO: Add length to plate_no, chasis, etc and proper validation
 */
export class UploadVehicleDetailsDto {
  @IsUUID()
  truck_category_id: string;

  @IsUUID()
  truck_type_id: string;

  @IsNotEmpty()
  @IsString()
  color: string;

  @IsNotEmpty()
  @IsString()
  @Length(3)
  make: string;

  @IsNotEmpty()
  @IsString()
  @Length(3)
  model: string;

  @IsNotEmpty()
  @IsString()
  @IsNumberString()
  plate_no: string;

  @IsNotEmpty()
  @IsString()
  @IsNumberString()
  chasis_no: string;

  @IsUUID()
  load_type_id: string;

  @IsNotEmpty()
  @IsString()
  @IsNumberString()
  truck_license_no: string;
}
