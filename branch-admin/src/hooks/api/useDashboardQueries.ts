"use client";

import { useQuery } from "@tanstack/react-query";
import { DASHBOARD_METRICS, UPCOMING_BOOKINGS, apiDelay } from "@/api/mockData";

export const useDashboardMetrics = () => {
    return useQuery({
        queryKey: ["dashboard", "metrics"],
        queryFn: async () => {
            await apiDelay();
            return DASHBOARD_METRICS;
        },
    });
};

export const useUpcomingBookings = () => {
    return useQuery({
        queryKey: ["dashboard", "upcoming-bookings"],
        queryFn: async () => {
            await apiDelay();
            return UPCOMING_BOOKINGS;
        },
    });
};

export const useDashboardCharts = () => {
    return useQuery({
        queryKey: ["dashboard", "charts"],
        queryFn: async () => {
            await apiDelay();
            return {
                bookingTrends: [30, 40, 35, 50, 49, 60, 70],
                barberActivity: [12, 19, 3, 5, 2, 3],
            };
        },
    });
};
