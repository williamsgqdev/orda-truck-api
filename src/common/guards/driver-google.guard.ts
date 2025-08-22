import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class DriverGoogleAuthGuard extends AuthGuard('driver-google') {}
