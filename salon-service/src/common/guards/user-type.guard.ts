import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserType, AdminRole, AUTH_KEY, AuthOption } from '../decorators/user-type.decorator';

@Injectable()
export class UserTypeGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const authOptions = this.reflector.getAllAndOverride<AuthOption[]>(AUTH_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!authOptions || authOptions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.userType) {
            throw new UnauthorizedException('Authentication required');
        }

        const userUserType = user.userType as UserType;
        const userRole = user.role;

        const isAuthorized = authOptions.some(option => {
            if (option.type !== userUserType) return false;
            if (option.roles && option.roles.length > 0) {
                return option.roles.includes(userRole);
            }
            return true;
        });

        if (!isAuthorized) {
            throw new ForbiddenException('Access denied');
        }

        return true;
    }
}
