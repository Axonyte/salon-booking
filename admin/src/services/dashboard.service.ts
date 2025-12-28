import axiosInstance from "@/api/axios";

export interface DashboardStats {
    totalBranches: number;
    totalAdmins: number;
    todayBookings: number;
    todayRevenue: number;
}

export interface RecentActivity {
    action: string;
    branch: string;
    time: string;
    status: string;
}

export interface DashboardData {
    stats: DashboardStats;
    activity: RecentActivity[];
}

export const dashboardService = {
    getStats: async (): Promise<DashboardData> => {
        const response = await axiosInstance.get("/dashboard/super-admin/stats");
        return response.data;
    },
};
