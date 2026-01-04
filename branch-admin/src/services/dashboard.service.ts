import axiosInstance from "@/api/axios";

export interface BranchStats {
    todayBookings: number;
    todayRevenue: number;
    activeBarbers: number;
    totalCustomers: number;
}

export interface RecentActivity {
    action: string;
    customer: string;
    barber: string;
    time: string;
    status: string;
}

export interface DashboardData {
    stats: BranchStats;
    activity: RecentActivity[];
    charts: {
        bookingTrends: number[];
        barberActivity: number[];
        barberLabels: string[];
    };
}

export const dashboardService = {
    async getBranchStats(): Promise<DashboardData> {
        const response = await axiosInstance.get("/branch-admin/dashboard/stats");
        return response.data;
    },
};
