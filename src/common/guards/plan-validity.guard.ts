import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class PlanValidityGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    // Super admins bypass plan checks
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    if (!user.client) {
      throw new ForbiddenException('No client associated with user');
    }

    // Check if account is suspended
    if (user.client.isSuspended) {
      throw new ForbiddenException('Account is suspended');
    }

    // Check plan validity
    const daysRemaining = Math.ceil(
      (new Date(user.client.planExpiryDate).getTime() - Date.now()) /
        (1000 * 60 * 60 * 24),
    );

    if (daysRemaining <= 0) {
      throw new ForbiddenException('Plan has expired');
    }

    // Attach days remaining to request for potential use
    request.planDaysRemaining = daysRemaining;

    return true;
  }
}
