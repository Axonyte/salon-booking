import { SetMetadata } from '@nestjs/common';

export enum UserType {
    ADMIN = 'ADMIN',
    CUSTOMER = 'CUSTOMER',
    BARBER = 'BARBER',
}

export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

export interface AuthOption {
    type: UserType;
    roles?: (AdminRole | string)[];
}

export const AUTH_KEY = 'auth_options';

export const Auth = (options: AuthOption[]) => SetMetadata(AUTH_KEY, options);
