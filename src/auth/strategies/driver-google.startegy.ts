import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from 'src/auth/auth.service';
import { Role } from 'src/users/entities';

@Injectable()
export class DriverGoogleStrategy extends PassportStrategy(
  Strategy,
  'driver-google',
) {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('DRIVER_GOOGLE_AUTH_CLIENT_ID'),
      clientSecret: configService.get<string>('DRIVER_GOOGLE_AUTH_SECRET_ID'),
      callbackURL: `${configService.get<string>('APP_BASE_URL')}/api/v1/auth/driver/google-redirect`,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _access_token: string,
    _refresh_token: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    const user = await this.authService.googleSignin(
      profile._json.email,
      Role.driver,
    );
    done(null, user);
  }
}
