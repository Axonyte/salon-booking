import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";

export const useDashboardStats = () => {
    return useQuery({
        queryKey: ["dashboard", "stats"],
        queryFn: () => dashboardService.getBranchStats(),
        refetchInterval: 60000, // Refresh every minute
    });
};

export const useDashboardMetrics = () => {
    const { data, ...rest } = useDashboardStats();

    // Transform API data into UI metric format
    const metrics = data ? [
        {
            title: "Today's Revenue",
            value: `$${data.stats.todayRevenue}`,
            icon: "DollarLineIcon",
            color: "success",
            change: "+12.5%", // These could be calculated if we had historical data
        },
        {
            title: "Today's Bookings",
            value: data.stats.todayBookings.toString(),
            icon: "CalenderIcon",
            color: "brand",
            change: "+5.2%",
        },
        {
            title: "Active Barbers",
            value: data.stats.activeBarbers.toString(),
            icon: "GroupIcon",
            color: "blue",
        },
        {
            title: "Total Customers",
            value: data.stats.totalCustomers.toString(),
            icon: "GroupIcon",
            color: "orange",
        },
    ] : [];

    return { ...rest, data: metrics };
};

export const useUpcomingBookings = () => {
    const { data, ...rest } = useDashboardStats();
    return { ...rest, data: data?.activity || [] };
};

export const useDashboardCharts = () => {
    const { data, ...rest } = useDashboardStats();

    return {
        ...rest,
        data: data?.charts || {
            bookingTrends: [0, 0, 0, 0, 0, 0, 0],
            barberActivity: [] as number[],
            barberLabels: [] as string[],
        }
    };
};
