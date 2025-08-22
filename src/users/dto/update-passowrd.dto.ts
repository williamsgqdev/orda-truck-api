import { IsStrongPassword } from 'class-validator';

export class UpdatePasswordDto {
  @IsStrongPassword()
  current_password: string;

  @IsStrongPassword()
  new_password: string;
}
