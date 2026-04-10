import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { customerService } from "@/services/customer.service";
import toast from "react-hot-toast";

export const customerKeys = {
    all: ["customers"] as const,
    lists: () => [...customerKeys.all, "list"] as const,
    list: (filters?: any) => [...customerKeys.lists(), filters] as const,
    details: () => [...customerKeys.all, "detail"] as const,
    detail: (id: string) => [...customerKeys.details(), id] as const,
    bookings: (id: string) => [...customerKeys.detail(id), "bookings"] as const,
};

export function useCustomers(filters?: any) {
    return useQuery({
        queryKey: customerKeys.list(filters),
        queryFn: () => customerService.getAll(filters),
    });
}

export function useCustomer(id: string) {
    return useQuery({
        queryKey: customerKeys.detail(id),
        queryFn: () => customerService.getById(id),
        enabled: !!id,
    });
}

export function useCustomerBookings(id: string) {
    return useQuery({
        queryKey: customerKeys.bookings(id),
        queryFn: () => customerService.getBookings(id),
        enabled: !!id,
    });
}

export function useUpdateCustomerStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
            customerService.toggleStatus(id, isActive),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: customerKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
            toast.success("Customer status updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update customer status");
        },
    });
}

export function useUpdateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Parameters<typeof customerService.update>[1]> }) =>
            customerService.update(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: customerKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
            toast.success("Customer updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update customer");
        },
    });
}
