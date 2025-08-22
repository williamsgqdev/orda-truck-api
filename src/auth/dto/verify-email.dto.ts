import { IsEmail, IsNumberString, Length } from 'class-validator';

export class VerifyEmailDto {
  @IsEmail()
  email: string;

  @IsNumberString()
  @Length(4, 4)
  otp: string;
}
