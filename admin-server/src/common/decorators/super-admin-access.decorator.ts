import { SetMetadata } from '@nestjs/common';

export interface SuperAdminAccessOptions {
    /**
     * The specific permission required for Super Admins
     */
    permission?: string;
}

export const SUPER_ADMIN_ACCESS_KEY = 'super_admin_access';
export const SuperAdminAccess = (options: SuperAdminAccessOptions = {}) => SetMetadata(SUPER_ADMIN_ACCESS_KEY, options);
