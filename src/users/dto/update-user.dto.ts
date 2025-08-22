import { IsAlpha, IsOptional } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsAlpha()
  first_name: string;

  @IsOptional()
  @IsAlpha()
  last_name: string;
}
