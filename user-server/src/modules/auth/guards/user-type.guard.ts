import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { USER_TYPES_KEY } from '../decorators/user-types.decorator';
import { UserType } from '../auth.service';

@Injectable()
export class UserTypeGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredTypes = this.reflector.getAllAndOverride<UserType[]>(USER_TYPES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredTypes || requiredTypes.length === 0) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        const hasType = requiredTypes.includes(user.userType);

        if (!hasType) {
            throw new ForbiddenException('Access denied for this user type');
        }

        return true;
    }
}
