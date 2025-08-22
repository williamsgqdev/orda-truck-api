import {
  IsEmail,
  IsNotEmpty,
  IsNumberString,
  IsStrongPassword,
  Length,
} from 'class-validator';

export class ResetPasswordCompleteDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsStrongPassword()
  password: string;

  @Length(4, 4)
  @IsNumberString()
  otp: string;
}
