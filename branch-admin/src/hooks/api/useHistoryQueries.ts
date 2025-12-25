import { useQuery } from "@tanstack/react-query";
import { HISTORY_DATA, apiDelay } from "@/api/mockData";

export const useActivityHistory = () => {
    return useQuery({
        queryKey: ["history"],
        queryFn: async () => {
            await apiDelay(800);
            // Enhance mock data for detailed view
            return HISTORY_DATA.map((h: any) => ({
                ...h,
                target: h.action.includes("service") ? "Service Catalog" : "Branch Settings",
                type: h.action.includes("Added") ? "create" : "update"
            }));
        },
    });
};
