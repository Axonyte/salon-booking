import { useQuery } from "@tanstack/react-query";
import { reportService } from "@/services/report.service";

export const useReports = (branchId?: string) => {
    return useQuery({
        queryKey: ["reports", branchId],
        queryFn: async () => {
            if (!branchId) return null;
            
            const data = await reportService.getBranchReports(branchId);
            
            // Transform the real data into the format expected by the branch reports UI
            return {
                overview: [
                    { title: "Total Revenue", value: data.summary.totalRevenue, icon: "DollarLineIcon", color: "blue" },
                    { title: "Total Bookings", value: data.summary.totalBookings, icon: "CalenderIcon", color: "green" },
                    { title: "Total Barbers", value: data.summary.totalBarbers, icon: "GroupIcon", color: "orange" },
                    { title: "Total Customers", value: data.summary.totalCustomers, icon: "BoxIcon", color: "purple" },
                ],
                revenueTrend: {
                    categories: data.trends.dates,
                    series: [{ name: "Revenue", data: data.trends.revenue }]
                },
                serviceDistribution: {
                    labels: data.services.map(s => s.name),
                    series: data.services.map(s => s.revenue)
                },
                barberPerformance: data.barbers.map(b => ({
                    name: b.name,
                    bookings: b.bookings,
                    revenue: b.revenue,
                    rating: 5.0 // Fallback as backend doesn't provide rating in this endpoint
                }))
            };
        },
        enabled: !!branchId,
    });
};
