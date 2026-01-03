export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

export interface Admin {
    id: string;
    email: string;
    role: AdminRole;
    name: string;
    avatar?: string;
    branchId?: string;
    permissions?: string[];
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
}
