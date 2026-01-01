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
        const response = await axiosInstance.get("/super-admin/dashboard/stats");
        const data = response.data;
        return {
            stats: data.stats,
            activity: data.recentActivity ? data.recentActivity.map((item: any) => ({
                action: item.title,
                branch: item.description,
                time: item.time,
                status: item.status
            })) : []
        };
    },
};
