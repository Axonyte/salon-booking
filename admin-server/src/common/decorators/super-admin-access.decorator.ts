import { SetMetadata } from '@nestjs/common';

export interface SuperAdminAccessOptions {
    /**
     * The type of resource being accessed (e.g., 'booking', 'branch', 'service')
     */
    resource?: string;
    /**
     * Whether to check the ID parameter directly against user.branchId (for branches)
     */
    checkParamId?: boolean;
    /**
     * The specific permission required for Super Admins
     */
    permission?: string;
}

export const SUPER_ADMIN_ACCESS_KEY = 'super_admin_access';
export const SuperAdminAccess = (options: SuperAdminAccessOptions = {}) => SetMetadata(SUPER_ADMIN_ACCESS_KEY, options);
