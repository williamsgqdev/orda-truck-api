import { IsNotEmpty, IsString } from 'class-validator';

export class AddOrUpdateTokenDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}
