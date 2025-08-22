import { Type } from 'class-transformer';
import {
  IsAlpha,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Length,
  Min,
  Validate,
  ValidationArguments,
} from 'class-validator';
import { IDType } from 'src/users/entities';

// Custom validator for id_no
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'idNoValidation', async: false })
export class IDNoValidator implements ValidatorConstraintInterface {
  validate(idNo: string, args: ValidationArguments): boolean {
    const object = args.object as UploadDriverDetailsDto;
    const idType = object.id_type;

    console.log({ idType });

    if (idType === IDType.voters_card) {
      return idNo.length >= 19 && idNo.length <= 20;
    }

    if (idType === IDType.nin) {
      return idNo.length === 11;
    }

    // Allow other cases if not explicitly checked
    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    const object = args.object as UploadDriverDetailsDto;
    const idType = object.id_type;

    if (idType === IDType.voters_card) {
      return 'id_no must be between 19 and 20 characters when id_type is voters card.';
    }

    if (idType === IDType.nin) {
      return 'id_no must be 11 characters when id_type is NIN.';
    }

    return 'Invalid id_no length.';
  }
}

export class UploadDriverDetailsDto {
  @IsNotEmpty()
  @IsString()
  @IsAlpha()
  first_name: string;

  @IsNotEmpty()
  @IsString()
  @IsAlpha()
  last_name: string;

  @IsNotEmpty()
  @IsUUID()
  state_id: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Min(1)
  @Type(() => Number)
  years_of_exp: number;

  @IsNotEmpty()
  @IsEnum(IDType)
  id_type: IDType;

  @IsNotEmpty()
  @IsDateString()
  dob: string;

  @IsNotEmpty()
  @IsString()
  @Length(12, 12)
  drivers_license_no: string;

  @IsNotEmpty()
  @IsString()
  @Validate(IDNoValidator)
  id_no: string;
}
