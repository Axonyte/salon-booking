import { useQuery } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";

// Mock Report Data
const REPORT_DATA = {
    overview: [
        { title: "Total Revenue", value: "AED 12,450", icon: "DollarLineIcon", color: "blue" },
        { title: "Total Bookings", value: "482", icon: "CalenderIcon", color: "green" },
        { title: "Avg. Rating", value: "4.8", icon: "GroupIcon", color: "orange" },
        { title: "Cancel Rate", value: "2.4%", icon: "BoxIcon", color: "purple" },
    ],
    revenueTrend: {
        categories: ["May 14", "May 15", "May 16", "May 17", "May 18", "May 19", "May 20"],
        series: [{ name: "Revenue", data: [450, 620, 580, 710, 850, 1100, 950] }]
    },
    serviceDistribution: {
        labels: ["Haircuts", "Beard Trim", "Shaving", "Others"],
        series: [45, 25, 15, 15]
    },
    barberPerformance: [
        { name: "Fadi Al-Amin", bookings: 142, revenue: "AED 4,250", rating: 4.9 },
        { name: "Omar Sharif", bookings: 128, revenue: "AED 3,840", rating: 4.7 },
        { name: "Said Hassan", bookings: 94, revenue: "AED 2,820", rating: 4.8 },
        { name: "Ali Raza", bookings: 86, revenue: "AED 2,580", rating: 4.6 },
    ]
};

export const useReports = () => {
    return useQuery({
        queryKey: ["reports"],
        queryFn: async () => {
            await apiDelay(1200);
            return REPORT_DATA;
        },
    });
};
