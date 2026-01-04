import axiosInstance from "@/api/axios";

export interface Barber {
    id?: string;
    _id: string;
    name: string;
    email: string;
    phone?: string;
    specialization?: string;
    avatar?: string;
    bio?: string;
    experience?: string;
    services?: string[];
    gallery?: string[];
    workingHours: {
        start: string;
        end: string;
    };
    branchId: string;
    status: 'active' | 'inactive';
    createdAt: string;
    updatedAt: string;
}

export interface CreateBarberDto {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    specialization?: string;
    avatar?: string;
}

class BarberService {
    async getAll(): Promise<Barber[]> {
        const response = await axiosInstance.get<Barber[]>("/branch-admin/barbers");
        return response.data.map(b => this.normalize(b));
    }

    async getById(id: string): Promise<Barber> {
        const response = await axiosInstance.get<Barber>(`/branch-admin/barbers/${id}`);
        return this.normalize(response.data);
    }

    async create(data: CreateBarberDto): Promise<Barber> {
        const response = await axiosInstance.post<Barber>("/branch-admin/barbers", data);
        return this.normalize(response.data);
    }

    async update(id: string, data: Partial<CreateBarberDto>): Promise<Barber> {
        const response = await axiosInstance.put<Barber>(`/branch-admin/barbers/${id}`, data);
        return this.normalize(response.data);
    }

    private normalize(barber: any): any {
        if (!barber) return barber;
        return {
            ...barber,
            id: barber.id || barber._id,
        };
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/branch-admin/barbers/${id}`);
    }
}

export const barberService = new BarberService();
export default barberService;
