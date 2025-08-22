import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import {
  AtStrategy,
  DriverGoogleStrategy,
  LocalStrategy,
  RtStrategy,
  UserGoogleStrategy,
} from './strategies';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [JwtModule.register({}), UsersModule],
  providers: [
    AuthService,
    LocalStrategy,
    AtStrategy,
    RtStrategy,
    DriverGoogleStrategy,
    UserGoogleStrategy,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
