import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserType, AdminRole, AUTH_KEY, AuthOption } from '../decorators/user-type.decorator';
import { UsersService } from '../../modules/users/users.service';
import { BarbersService } from '../../modules/barbers/barbers.service';
import { CustomersService } from '../../modules/customers/customers.service';

/**
 * UserTypeGuard - Checks if the authenticated user matches any of the required AuthOptions
 * This guard also performs fresh DB verification and password hash matching.
 */
@Injectable()
export class UserTypeGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private readonly usersService: UsersService,
        private readonly barbersService: BarbersService,
        private readonly customersService: CustomersService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        // 1. Get auth options from decorator
        const authOptions = this.reflector.getAllAndOverride<AuthOption[]>(AUTH_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // If no auth options specified, route is public (allow all)
        if (!authOptions || authOptions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const payload = request.user; // From JwtAuthGuard

        // 2. User must be authenticated (Token must be valid)
        if (!payload || !payload.sub || !payload.userType) {
            throw new UnauthorizedException('Authentication required');
        }

        const payloadUserType = payload.userType as UserType;
        const payloadAdminRole = payload.role as AdminRole;

        // 3. PRE-VERIFICATION: Does the token claim to have the required access?
        // This avoids unnecessary DB lookups if the token doesn't even match the requirements.
        const isPayloadAuthorized = authOptions.some(option => {
            if (option.type !== payloadUserType) return false;
            if (payloadUserType === UserType.ADMIN && option.roles && option.roles.length > 0) {
                return option.roles.includes(payloadAdminRole);
            }
            return true;
        });

        if (!isPayloadAuthorized) {
            throw new ForbiddenException('Access denied. You do not have permission to access this resource.');
        }

        // 4. ACTIVE VERIFICATION: Fetch from DB to ensure user exists and password hash matches
        let user: any;
        switch (payloadUserType) {
            case UserType.ADMIN:
                user = await this.usersService.findById(payload.sub);
                break;
            case UserType.BARBER:
                user = await this.barbersService.findById(payload.sub);
                break;
            case UserType.CUSTOMER:
                user = await this.customersService.findById(payload.sub);
                break;
            default:
                throw new UnauthorizedException('Invalid user type in token');
        }

        if (!user) {
            throw new UnauthorizedException('User no longer exists or collection mismatch');
        }

        // 5. Password Invalidation Check
        if (payload.passwordHash && payload.passwordHash !== user.password) {
            throw new UnauthorizedException('Password has been changed. Please login again.');
        }

        // 6. FINAL AUTHORIZATION: Check again with fresh DB data (in case status/role changed)
        const dbUserType = payloadUserType; // UserType is tied to the collection we fetched from
        const dbAdminRole = user.role as AdminRole;

        const isFinallyAuthorized = authOptions.some(option => {
            if (option.type !== dbUserType) return false;
            if (dbUserType === UserType.ADMIN && option.roles && option.roles.length > 0) {
                return option.roles.includes(dbAdminRole);
            }
            return true;
        });

        if (!isFinallyAuthorized) {
            throw new ForbiddenException('Access denied. Your role or permissions have been updated.');
        }

        // 7. Update request.user with the fresh DB data for downstream use
        request.user = {
            userId: user._id.toString(),
            email: user.email,
            name: user.name,
            userType: dbUserType,
            role: dbUserType === UserType.ADMIN ? dbAdminRole : undefined,
            branchId: user.branchId,
        };

        return true;
    }
}
