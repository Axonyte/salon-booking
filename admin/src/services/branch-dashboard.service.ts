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
    };
}

export const branchDashboardService = {
    async getBranchStats(branchId?: string): Promise<DashboardData> {
        // Use the new branch-specific endpoint if branchId is provided
        const url = branchId
            ? `/dashboard/branch/${branchId}`
            : "/dashboard/branch-admin";

        const response = await axiosInstance.get(url);
        return response.data;
    },
};
