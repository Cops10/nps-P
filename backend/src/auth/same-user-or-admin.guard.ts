import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import type { JwtRequestUser } from './auth.types';

@Injectable()
export class SameUserOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtRequestUser }>();
    const user = req.user;
    const resourceId = req.params['id'];

    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    if (resourceId && user.userId === resourceId) return true;

    throw new ForbiddenException('You can only access your own profile');
  }
}
