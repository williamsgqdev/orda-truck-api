import {
  IsAlpha,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

export class EditDriverProfileDto {
  @IsOptional()
  @IsNotEmpty()
  @IsAlpha()
  first_name: string;

  @IsOptional()
  @IsNotEmpty()
  @IsAlpha()
  last_name: string;

  @IsOptional()
  @IsUUID()
  state_id: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Length(12, 12)
  drivers_license_no: string;
}
