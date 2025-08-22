import { IsEmail, IsPhoneNumber, IsStrongPassword } from 'class-validator';

export class SignupDto {
  @IsEmail()
  email: string;

  @IsPhoneNumber('NG')
  phone_number: string;

  @IsStrongPassword()
  password: string;
}
