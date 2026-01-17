import { SetMetadata } from '@nestjs/common';

// Admin-specific roles
export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

// Admin-specific permissions
export enum AdminPermission {
    DASHBOARD = 'dashboard',
    BRANCHES = 'branches',
    SERVICES = 'services',
    PACKAGES = 'packages',
    SUPER_ADMINS = 'super_admins',
    BRANCH_MANAGEMENT = 'branch_management',
    BRANCH_ADMINS = 'branch_admins',
    BOOKINGS = 'bookings',
    CUSTOMERS = 'customers',
    BARBERS = 'barbers',
    INVOICES = 'invoices',
    REPORTS = 'reports'
}

// Metadata key for the unified auth decorator
export const AUTH_KEY = 'auth_roles';

/**
 * Unified Auth decorator for admin-server
 * Usage: @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
 * @param roles - Array of allowed admin roles
 */
export const Auth = (roles: AdminRole[]) => SetMetadata(AUTH_KEY, roles);
