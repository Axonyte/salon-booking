import { useQuery } from "@tanstack/react-query";
import { INVOICES_DATA, apiDelay } from "@/api/mockData";

export const useInvoices = () => {
    return useQuery({
        queryKey: ["invoices"],
        queryFn: async () => {
            await apiDelay(1000);
            return INVOICES_DATA;
        },
    });
};

export const useInvoice = (id: string) => {
    return useQuery({
        queryKey: ["invoices", id],
        queryFn: async () => {
            await apiDelay(500);
            return INVOICES_DATA.find(inv => inv.id === id);
        },
        enabled: !!id,
    });
};
