import { SetMetadata } from '@nestjs/common';

// User types in the system
export enum UserType {
    BARBER = 'BARBER',
    CUSTOMER = 'CUSTOMER',
    ADMIN = 'ADMIN',
}

// Admin-specific roles (only applicable when UserType is ADMIN)
export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

export interface AuthOption {
    type: UserType;
    roles?: AdminRole[];
}

// Metadata key for the unified auth decorator
export const AUTH_KEY = 'auth_options';

/**
 * Unified Auth decorator - replaces UserTypes and AdminRoles
 * Usage: @Auth([{ type: UserType.BARBER }, { type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
 * @param options - Array of allowed user types and optionally their roles
 */
export const Auth = (options: AuthOption[]) => SetMetadata(AUTH_KEY, options);
