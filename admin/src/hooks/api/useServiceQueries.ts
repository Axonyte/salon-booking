"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { serviceApi, CreateServiceDto } from "@/services/service.api";
import { toast } from "react-hot-toast";

export const useServices = (branchId?: string) => {
    return useQuery({
        queryKey: ["services", branchId],
        queryFn: () => serviceApi.getAll(branchId),
    });
};

export const useService = (id: string) => {
    return useQuery({
        queryKey: ["service", id],
        queryFn: () => serviceApi.getById(id),
        enabled: !!id,
    });
};

export const useAddService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (newService: CreateServiceDto) => serviceApi.create(newService),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            toast.success("Service created successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to create service";
            toast.error(message);
        }
    });
};

export const useUpdateService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateServiceDto> }) =>
            serviceApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            toast.success("Service updated successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to update service";
            toast.error(message);
        }
    });
};

export const useDeleteService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => serviceApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            toast.success("Service deleted successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to delete service";
            toast.error(message);
        }
    });
};
