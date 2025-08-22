import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { AuthenticationTemplate } from './template/authentication.template';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport(
      {
        host: configService.get<string>('SMTP_HOST'),
        port: configService.get<number>('SMTP_PORT'),
        auth: {
          user: configService.get<string>('SMTP_USERNAME'),
          pass: configService.get<string>('SMTP_PASSWORD'),
        },
      },
      {
        from: {
          name: configService.get<string>('SMTP_ADDRESS_NAME'),
          address: configService.get<string>('SMTP_ADDRESS'),
        },
      },
    );
  }

  async emailVerification(email: string, otp: string) {
    await this.transporter.sendMail({
      to: email,
      subject: 'Verify Your Account - SaferTruck',
      html: AuthenticationTemplate.emailVerification(otp),
    });
  }

  async resetPassword(email: string, otp: string) {
    await this.transporter.sendMail({
      to: email,
      subject: 'Reset Passowrd - SaferTruck',
      html: AuthenticationTemplate.resetPassword(otp),
    });
  }
}
