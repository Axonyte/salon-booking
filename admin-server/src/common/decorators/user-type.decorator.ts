import { SetMetadata } from '@nestjs/common';

// Admin-specific roles
export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

// Admin-specific permissions
export enum AdminPermission {
    BRANCH_MANAGEMENT = 'branch_management',
    SERVICE_MANAGEMENT = 'service_management',
    ADMIN_MANAGEMENT = 'admin_management',
    BOOKING_VIEW = 'booking_view',
    REPORTS_VIEW = 'reports_view',
    SETTINGS = 'settings',
}

// Metadata key for the unified auth decorator
export const AUTH_KEY = 'auth_roles';

/**
 * Unified Auth decorator for admin-server
 * Usage: @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
 * @param roles - Array of allowed admin roles
 */
export const Auth = (roles: AdminRole[]) => SetMetadata(AUTH_KEY, roles);
