import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators';
import { Role, User } from 'src/users/entities';
import { Request } from 'express';
import { AuthenticatedSocket } from '../interfaces';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const requestType = context.getType();

    let request: AuthenticatedSocket | Request;

    switch (requestType) {
      case 'ws':
        request = context.switchToWs().getClient();
        break;
      default:
        request = context.switchToHttp().getRequest();
        break;
    }

    console.log({ requestType });

    const user = request?.user as User;

    if (requiredRoles.includes(user.role)) return true;
    throw new ForbiddenException(
      `Access denied. Only ${requiredRoles.join()} can access this resource`,
    );
  }
}
