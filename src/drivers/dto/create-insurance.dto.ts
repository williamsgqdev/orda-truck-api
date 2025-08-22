import { IsBoolean, IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class CreateInsuranceDto {
  @IsNotEmpty()
  @IsBoolean()
  use_safer_insurance: boolean;

  @ValidateIf((dto: CreateInsuranceDto) => !dto.use_safer_insurance)
  @IsNotEmpty()
  @IsString()
  policy_number: string;

  @ValidateIf((dto: CreateInsuranceDto) => !dto.use_safer_insurance)
  @IsNotEmpty()
  @IsString()
  provider_name: string;

  @ValidateIf((dto: CreateInsuranceDto) => !dto.use_safer_insurance)
  @IsNotEmpty()
  @IsString()
  package_name: string;
}
