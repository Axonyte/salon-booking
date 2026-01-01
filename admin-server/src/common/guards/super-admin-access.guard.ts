import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SUPER_ADMIN_ACCESS_KEY, SuperAdminAccessOptions } from '../decorators/super-admin-access.decorator';
import { AdminRole } from '../decorators/user-type.decorator';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class SuperAdminAccessGuard implements CanActivate {
    private readonly salonServiceUrl: string;

    constructor(
        private reflector: Reflector,
        private httpService: HttpService,
        private configService: ConfigService,
    ) {
        this.salonServiceUrl = this.configService.get<string>('SALON_SERVICE_URL') as string;
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const options = this.reflector.getAllAndOverride<SuperAdminAccessOptions>(SUPER_ADMIN_ACCESS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!options) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Check permission if specified (primarily for Super Admins)
        if (options.permission && user.role === AdminRole.SUPER_ADMIN) {
            const hasPermission = user.permissions?.includes(options.permission);
            if (!hasPermission) {
                throw new ForbiddenException(`You do not have the required permission: ${options.permission}`);
            }
        }

        // Super Admin has access to everything else if they pass the permission check
        if (user.role === AdminRole.SUPER_ADMIN) {
            return true;
        }

        const branchId = user.branchId;
        if (!branchId) {
            throw new ForbiddenException('Branch ID not found in user profile');
        }

        // Case 1: Check param ID directly (for branches)
        if (options.checkParamId) {
            const paramId = request.params.id;
            if (paramId && paramId !== branchId) {
                throw new ForbiddenException('You only have access to your own branch');
            }
            return true;
        }

        // Case 2: Fetch resource and check branch_id (for bookings, services, etc)
        if (options.resource && request.params.id) {
            try {
                const url = `${this.salonServiceUrl}/${options.resource}s/${request.params.id}`;
                const response = await lastValueFrom(this.httpService.get(url));
                const resource = response.data;

                if (!resource) {
                    throw new NotFoundException(`${options.resource} not found`);
                }

                // Check branch_id in the resource
                const resourceBranchId = resource.branch_id || resource.branchId;

                if (resourceBranchId && resourceBranchId !== branchId) {
                    throw new ForbiddenException(`You do not have access to this ${options.resource}`);
                }
            } catch (error) {
                if (error instanceof ForbiddenException || error instanceof NotFoundException) {
                    throw error;
                }
                if (error.response?.status === 404) {
                    throw new NotFoundException(`${options.resource} not found`);
                }
                throw new ForbiddenException(`Could not verify access to ${options.resource}`);
            }
        }

        return true;
    }
}
