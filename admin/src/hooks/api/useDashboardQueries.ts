"use client";

import { useQuery } from "@tanstack/react-query";
import { branchDashboardService } from "@/services/branch-dashboard.service";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

export const useDashboardStats = (branchId?: string) => {
    return useQuery({
        queryKey: ["dashboard", "stats", branchId],
        queryFn: () => branchDashboardService.getBranchStats(branchId),
        refetchInterval: 60000, // Refresh every minute
        enabled: !!branchId,
    });
};

export const useDashboardMetrics = (branchId?: string) => {
    const { data, ...rest } = useDashboardStats(branchId);
    const { formatAmount, isCurrency } = useAmountDisplay();

    // Transform API data into UI metric format
    const metrics = data?.stats ? [
        {
            title: isCurrency ? "Today's Revenue" : "Today's Units",
            value: formatAmount(data.stats.todayRevenue ?? 0),
            icon: "DollarLineIcon",
            color: "success",
            change: "+12.5%", // These could be calculated if we had historical data
        },
        {
            title: "Today's Bookings",
            value: (data.stats.todayBookings ?? 0).toString(),
            icon: "CalenderIcon",
            color: "brand",
            change: "+5.2%",
        },
        {
            title: "Active Barbers",
            value: (data.stats.activeBarbers ?? 0).toString(),
            icon: "GroupIcon",
            color: "blue",
        },
        {
            title: "Total Customers",
            value: (data.stats.totalCustomers ?? 0).toString(),
            icon: "GroupIcon",
            color: "orange",
        },
    ] : [];

    return { ...rest, data: metrics };
};

export const useUpcomingBookings = (branchId?: string) => {
    const { data, ...rest } = useDashboardStats(branchId);
    return { ...rest, data: data?.activity || [] };
};

export const useDashboardCharts = (branchId?: string) => {
    const { data, ...rest } = useDashboardStats(branchId);

    return {
        ...rest,
        data: data?.charts || {
            bookingTrends: [0, 0, 0, 0, 0, 0, 0],
            barberActivity: [0, 0, 0, 0, 0, 0],
        }
    };
};
