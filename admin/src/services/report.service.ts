import axiosInstance from "@/api/axios";

export interface GlobalReportData {
    summary: {
        totalBranches: number;
        totalBookings: number;
        totalBarbers: number;
        totalCustomers: number;
        totalRevenue: number;
    };
    branches: {
        _id: string;
        name: string;
        revenue: number;
        bookings: number;
    }[];
    barbers: {
        _id: string;
        name: string;
        branch: string;
        branchId?: string;
        revenue: number;
        bookings: number;
        completed?: number;
        cancelled?: number;
        repeated?: number;
        new?: number;
    }[];
    services: {
        name: string;
        count: number;
        revenue: number;
    }[];
    trends: {
        dates: string[];
        revenue: number[];
        bookings: number[];
    };
}

export interface BranchReportData {
    branch: { _id: string; name: string };
    summary: {
        totalBookings: number;
        totalBarbers: number;
        totalCustomers: number;
        totalRevenue: number;
    };
    barbers: {
        _id: string;
        name: string;
        revenue: number;
        bookings: number;
    }[];
    services: {
        name: string;
        count: number;
        revenue: number;
    }[];
    trends: {
        dates: string[];
        revenue: number[];
        bookings: number[];
    };
}

export const reportService = {
    getGlobalReports: async (): Promise<GlobalReportData> => {
        const response = await axiosInstance.get("/super-admin/dashboard/reports");
        return response.data;
    },

    getBranchReports: async (branchId: string): Promise<BranchReportData> => {
        const response = await axiosInstance.get(`/super-admin/dashboard/reports/branch/${branchId}`);
        return response.data;
    },
};
