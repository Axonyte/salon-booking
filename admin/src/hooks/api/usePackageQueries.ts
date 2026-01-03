"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { packageService, Package, CreatePackageDto, UpdatePackageDto } from "@/services/package.service";
import { toast } from "react-hot-toast";

export const usePackages = (branchId?: string) => {
    return useQuery({
        queryKey: ["packages", branchId],
        queryFn: async () => {
            const data = await packageService.getAll(branchId);
            return data;
        },
    });
};

export const usePackage = (id: string) => {
    return useQuery({
        queryKey: ["packages", id],
        queryFn: async () => {
            const data = await packageService.getById(id);
            return data;
        },
        enabled: !!id,
    });
};

export const useAddPackage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newPackage: CreatePackageDto) => {
            return await packageService.create(newPackage);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package created successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to create package");
        },
    });
};

export const useUpdatePackage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdatePackageDto }) => {
            return await packageService.update(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package updated successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to update package");
        },
    });
};

export const useDeletePackage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await packageService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package deleted successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to delete package");
        },
    });
};

export const useTogglePackageStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            return await packageService.update(id, { isActive: status === 'active' } as any);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package status updated.");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update package status");
        },
    });
};
