"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { barberService } from "@/services/barber.service";

export const useBarbers = (branchId?: string) => {
    return useQuery({
        queryKey: ["barbers", branchId],
        queryFn: async () => {
            return barberService.getAll(branchId);
        },
    });
};

export const useBarber = (id: string) => {
    return useQuery({
        queryKey: ["barber", id],
        queryFn: async () => {
            return barberService.getById(id);
        },
        enabled: !!id,
    });
};

export const useAddBarber = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newBarber: any) => {
            return barberService.create(newBarber);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Barber added successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to add barber");
        },
    });
};

export const useUpdateBarber = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string, data: any }) => {
            return barberService.update(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            queryClient.invalidateQueries({ queryKey: ["barber"] });
            toast.success("Barber updated successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to update barber";
            toast.error(message);
        },
    });
};

export const useDeleteBarber = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            return barberService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Barber deleted successfully!");
        },
    });
};

export const useResetBarberPassword = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, password }: { id: string, password: string }) => {
            return barberService.update(id, { password });
        },
        onSuccess: () => {
            toast.success("Password reset successfully!");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to reset password";
            toast.error(message);
        },
    });
};

export const useBarberAvailability = (id: string, params: { date?: string; startDate?: string; endDate?: string }) => {
    return useQuery({
        queryKey: ["barberAvailability", id, params],
        queryFn: () => barberService.getAvailability(id, params),
        enabled: !!id && (!!params.date || !!params.startDate),
    });
};

export const useUploadBarberGalleryImage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, file }: { id: string; file: File }) => barberService.uploadGalleryImage(id, file),
        onSuccess: (_data, { id }) => {
            queryClient.invalidateQueries({ queryKey: ["barber", id] });
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Gallery image added");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to upload image";
            toast.error(message);
        },
    });
};

export const useRemoveBarberGalleryImage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, imageKey }: { id: string; imageKey: string }) =>
            barberService.removeGalleryImage(id, imageKey),
        onSuccess: (_data, { id }) => {
            queryClient.invalidateQueries({ queryKey: ["barber", id] });
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Image removed from gallery");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to remove image";
            toast.error(message);
        },
    });
};
