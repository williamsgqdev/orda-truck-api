import { IsEmail, IsEnum } from 'class-validator';
import { OtpUsecase } from 'src/users/entities';

export class ResendOtp {
  @IsEmail()
  email: string;

  @IsEnum(OtpUsecase)
  useCase: OtpUsecase;
}
