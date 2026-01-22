import { Injectable, CanActivate, ExecutionContext, ForbiddenException, HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SUPER_ADMIN_ACCESS_KEY, SuperAdminAccessOptions } from '../decorators/super-admin-access.decorator';
import { AdminRole } from '../decorators/user-type.decorator';
import { getTranslation } from '../utils/translation.util';

@Injectable()
export class SuperAdminAccessGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const options = this.reflector.getAllAndOverride<SuperAdminAccessOptions>(SUPER_ADMIN_ACCESS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!options || !options.permission) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Simple Role-Based Permission Check
        // Super Admins with the correct permission bypass logic.
        // Branch Admins must also have the permission if it's explicitly required on an endpoint.
        const userPermissions = user.permissions || [];

        let hasPermission = false;
        if (Array.isArray(options.permission)) {
            hasPermission = options.permission.some(p => userPermissions.includes(p));
        } else {
            hasPermission = userPermissions.includes(options.permission);
        }

        if (!hasPermission) {
            const required = Array.isArray(options.permission) ? options.permission.join(' or ') : options.permission;
            throw new ForbiddenException(getTranslation('ERROR.ACCESS.PERMISSION_DENIED', { permission: required }));
        }

        return true;
    }
}
