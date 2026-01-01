import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminRole, AUTH_KEY } from '../decorators/user-type.decorator';
import { UsersService } from '../../modules/users/users.service';

/**
 * UserTypeGuard - Checks if the authenticated admin user matches any of the required roles
 * This guard also performs fresh DB verification and password hash matching.
 */
@Injectable()
export class UserTypeGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private readonly usersService: UsersService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        // 1. Get required roles from decorator
        const requiredRoles = this.reflector.getAllAndOverride<AdminRole[]>(AUTH_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // If no roles specified, allow all authenticated admins (though usually we'd want specific roles)
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const payload = request.user; // From JwtAuthGuard

        // 2. User must be authenticated (Token must be valid)
        if (!payload || !payload.sub) {
            throw new UnauthorizedException('Authentication required');
        }

        const payloadAdminRole = payload.role as AdminRole;

        // 3. PRE-VERIFICATION: Does the token claim to have the required access?
        if (!requiredRoles.includes(payloadAdminRole)) {
            throw new ForbiddenException('Access denied. You do not have permission to access this resource.');
        }

        // 4. ACTIVE VERIFICATION: Fetch from DB to ensure user exists and password hash matches
        const user = await this.usersService.findById(payload.sub);

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        // 5. Password Invalidation Check
        if (payload.passwordHash && payload.passwordHash !== user.password) {
            throw new UnauthorizedException('Password has been changed. Please login again.');
        }

        // 6. FINAL AUTHORIZATION: Check again with fresh DB data
        const dbAdminRole = user.role as unknown as AdminRole;

        if (!requiredRoles.includes(dbAdminRole)) {
            throw new ForbiddenException('Access denied. Your role or permissions have been updated.');
        }

        // 7. Update request.user with the fresh DB data
        request.user = {
            userId: user._id.toString(),
            email: user.email,
            name: user.name,
            role: dbAdminRole,
            branchId: user.branchId,
            permissions: user.permissions || [],
        };

        return true;
    }
}
