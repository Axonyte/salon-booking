import { SetMetadata } from '@nestjs/common';

export interface SuperAdminAccessOptions {
    /**
     * The specific permission(s) required for Super Admins.
     * If an array is provided, the user must have at least one of the permissions.
     */
    permission?: string | string[];
}

export const SUPER_ADMIN_ACCESS_KEY = 'super_admin_access';
export const SuperAdminAccess = (options: SuperAdminAccessOptions = {}) => SetMetadata(SUPER_ADMIN_ACCESS_KEY, options);
