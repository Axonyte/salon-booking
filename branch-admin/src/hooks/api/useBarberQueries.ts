"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BARBERS_DATA, apiDelay } from "@/api/mockData";
import { toast } from "react-hot-toast";

export const useBarbers = () => {
    return useQuery({
        queryKey: ["barbers"],
        queryFn: async () => {
            await apiDelay();
            return BARBERS_DATA;
        },
    });
};

export const useBarber = (id: string | number) => {
    return useQuery({
        queryKey: ["barber", id],
        queryFn: async () => {
            await apiDelay();
            return BARBERS_DATA.find(b => b.id.toString() === id.toString());
        },
    });
};

export const useAddBarber = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newBarber: any) => {
            await apiDelay(1500);
            // In real app, this would be an axios.post
            return { ...newBarber, id: Math.random() };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Barber added successfully!");
        },
        onError: () => {
            toast.error("Failed to add barber. Please try again.");
        },
    });
};

export const useDeleteBarber = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await apiDelay(1000);
            return id;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["barbers"] });
            toast.success("Barber deleted successfully!");
        },
    });
};

export const useResetBarberPassword = () => {
    return useMutation({
        mutationFn: async ({ id, password }: { id: string | number, password: string }) => {
            await apiDelay(1500);
            return { id, success: true };
        },
        onSuccess: () => {
            toast.success("Password reset successfully!");
        }
    });
};
