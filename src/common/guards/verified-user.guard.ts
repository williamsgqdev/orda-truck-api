import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { DriverStatus } from 'src/drivers/entities';
import { IdVerificationStatus, Role, User } from 'src/users/entities';

@Injectable()
export class VerifyUserGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    let user: User;
    const contextType = context.getType();
    switch (contextType) {
      case 'http':
        user = context.switchToHttp().getRequest().user as User;
        break;
      case 'ws':
        user = context.switchToWs().getClient().user as User;
        break;
      default:
        throw new ForbiddenException('Unsupported context type');
    }

    return this.validateUser(user);
  }

  private validateUser(user: User) {
    switch (user.role) {
      case Role.user:
        if (user.id_verification_status !== IdVerificationStatus.verified)
          throw new ForbiddenException('Profile not verified');
        break;
      case Role.driver:
        console.log({ user });

        if (
          user?.drive_profile?.status !== DriverStatus.verified ||
          user.id_verification_status !== IdVerificationStatus.verified
        )
          throw new ForbiddenException('Profile not verified');
        break;
      default:
        throw new ForbiddenException('Invalid user role');
    }
    return true;
  }
}
