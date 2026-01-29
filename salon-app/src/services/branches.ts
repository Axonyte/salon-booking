import api from './api';

export interface Branch {
    id: string;
    name: string;
    address: string;
    phone: string;
    images?: string[];
    rating?: number;
    description?: string;
    operationalHours?: any;
}

export const getBranches = async (): Promise<Branch[]> => {
    try {
        const response = await api.get('/customer/branches');
        return response.data;
    } catch (error) {
        console.error('Error fetching branches:', error);
        throw error;
    }
};

export const getBranchById = async (id: string): Promise<Branch> => {
    try {
        const response = await api.get(`/customer/branches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching branch with id ${id}:`, error);
        throw error;
    }
};

export const getBranchBarbers = async (branchId: string): Promise<any[]> => {
    try {
        const response = await api.get(`/customer/branches/${branchId}/barbers`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching barbers for branch ${branchId}:`, error);
        throw error;
    }
};

export const getBranchServices = async (branchId: string): Promise<any[]> => {
    try {
        const response = await api.get(`/customer/branches/${branchId}/services`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching services for branch ${branchId}:`, error);
        throw error;
    }
};

export const getBranchGallery = async (branchId: string): Promise<any[]> => {
    try {
        const response = await api.get(`/customer/branches/${branchId}/gallery`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching gallery for branch ${branchId}:`, error);
        throw error;
    }
};

const branchService = {
    getBranches,
    getBranchById,
    getBranchBarbers,
    getBranchServices,
    getBranchGallery,
};

export default branchService;
