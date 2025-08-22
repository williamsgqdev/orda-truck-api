import {
  IsAlpha,
  IsBooleanString,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
  Validate,
} from 'class-validator';
import { IDType } from '../entities';
import { IDNoValidator } from 'src/drivers/dto';

export class CompleteProfileDto {
  @IsNotEmpty()
  @IsString()
  @IsAlpha()
  first_name: string;

  @IsNotEmpty()
  @IsString()
  @IsAlpha()
  last_name: string;

  @IsNotEmpty()
  @IsEnum(IDType)
  id_type: IDType;

  @IsNotEmpty()
  @IsDateString()
  dob: string;

  /**
   * TODO:  Add validation for lenght
   */
  @IsNotEmpty()
  @IsString()
  @Validate(IDNoValidator)
  id_no: string;

  @IsBooleanString()
  terms_n_condition: string;
}
