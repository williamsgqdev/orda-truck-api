import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import { IAuthToken } from 'src/auth/interfaces';
import { Request } from 'express';
import { Socket } from 'socket.io';

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: (request: Request | Socket) => {
        // Check if it's a WebSocket request by looking for socket.io specific properties
        if ('handshake' in request) {
          // WebSocket request
          const wsToken =
            request.handshake.headers?.authorization?.split(' ')[1] || null;
          return wsToken;
        }
        // Regular HTTP request
        return ExtractJwt.fromAuthHeaderAsBearerToken()(request);
      },
      secretOrKey: configService.get<string>('AT_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: IAuthToken) {
    const user = await this.authService.validateThroughToken(payload);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
