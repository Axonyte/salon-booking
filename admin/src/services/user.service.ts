import axiosInstance from "@/api/axios";

export enum AdminRole {
    SUPER_ADMIN = "SUPER_ADMIN",
    BRANCH_ADMIN = "BRANCH_ADMIN",
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    branchId?: string | null;
    avatar?: string;
}

export interface CreateBranchAdminRequest {
    name: string;
    email: string;
    password?: string;
    branchId?: string | null;
}

class UserService {
    private mapUser(user: any): User {
        return {
            ...user,
            branchId: user.branch_id || user.branchId,
        };
    }

    async getBranchAdmins(branchId?: string): Promise<User[]> {
        const url = branchId ? `/super-admin/users/branch-admins?branchId=${branchId}` : "/super-admin/users/branch-admins";
        const response = await axiosInstance.get<any[]>(url);
        return response.data.map((u) => this.mapUser(u));
    }

    async getSuperAdmins(): Promise<User[]> {
        const response = await axiosInstance.get<any[]>("/super-admin/users/super-admins");
        return response.data.map((u) => this.mapUser(u));
    }

    async getAllAdmins(): Promise<User[]> {
        const [branchAdmins, superAdmins] = await Promise.all([
            this.getBranchAdmins(),
            this.getSuperAdmins(),
        ]);
        return [...branchAdmins, ...superAdmins];
    }

    async createBranchAdmin(data: CreateBranchAdminRequest): Promise<User> {
        const response = await axiosInstance.post<any>("/super-admin/users/branch-admin", data);
        return this.mapUser(response.data);
    }

    async createSuperAdmin(data: any): Promise<User> {
        const response = await axiosInstance.post<any>("/super-admin/users/super-admin", data);
        return this.mapUser(response.data);
    }

    async updateBranchAdmin(id: string, data: Partial<CreateBranchAdminRequest>): Promise<User> {
        const response = await axiosInstance.patch<any>(`/super-admin/users/branch-admin/${id}`, data);
        return this.mapUser(response.data);
    }

    async updateSuperAdmin(id: string, data: any): Promise<User> {
        const response = await axiosInstance.patch<any>(`/super-admin/users/super-admin/${id}`, data);
        return this.mapUser(response.data);
    }

    async deleteUser(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/users/${id}`);
    }
}

export const userService = new UserService();
export default userService;
