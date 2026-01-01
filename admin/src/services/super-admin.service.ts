import axiosInstance from "@/api/axios";

export interface SuperAdmin {
    id: string;
    name: string;
    email: string;
    permissions: string[];
    isActive: boolean;
    createdAt?: string;
}

export interface Permission {
    key: string;
    label: string;
    description: string;
}

export interface CreateSuperAdminDto {
    name: string;
    email: string;
    password: string;
    permissions?: string[];
}

export interface UpdateSuperAdminDto {
    name?: string;
    email?: string;
    permissions?: string[];
    isActive?: boolean;
}

class SuperAdminService {
    async getAll(): Promise<SuperAdmin[]> {
        const response = await axiosInstance.get<SuperAdmin[]>("/super-admin/users/super-admins");
        return response.data;
    }

    async create(data: CreateSuperAdminDto): Promise<SuperAdmin> {
        const response = await axiosInstance.post<SuperAdmin>("/super-admin/users/super-admin", data);
        return response.data;
    }

    async update(id: string, data: UpdateSuperAdminDto): Promise<SuperAdmin> {
        const response = await axiosInstance.patch<SuperAdmin>(`/super-admin/users/super-admin/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/users/super-admin/${id}`);
    }

    async getPermissions(): Promise<Permission[]> {
        const response = await axiosInstance.get<{ permissions: Permission[] }>("/super-admin/users/permissions");
        return response.data.permissions;
    }
}

export const superAdminService = new SuperAdminService();
export default superAdminService;
