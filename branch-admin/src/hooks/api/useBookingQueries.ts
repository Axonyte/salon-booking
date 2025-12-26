"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UPCOMING_BOOKINGS, apiDelay } from "@/api/mockData";
import { toast } from "react-hot-toast";

export const useBookings = (status?: string) => {
    return useQuery({
        queryKey: ["bookings", status],
        queryFn: async () => {
            await apiDelay();
            // In real app, filter would happen in API
            return UPCOMING_BOOKINGS;
        },
    });
};

export const useUpdateBookingStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            await apiDelay(800);
            return { id, status };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking status updated.");
        },
    });
};

export const useAddBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newBooking: any) => {
            await apiDelay(1000);
            return { id: Math.random().toString(), ...newBooking };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking added successfully!");
        }
    });
};

export const useCalendarEvents = () => {
    return useQuery({
        queryKey: ["calendar-events"],
        queryFn: async () => {
            await apiDelay();
            return [
                { id: "1", title: "Ahmed Mansour", start: "2025-05-20T10:30:00", end: "2025-05-20T11:00:00", extendedProps: { barber: "Fadi" } },
                { id: "2", title: "John Doe", start: "2025-05-20T11:15:00", end: "2025-05-20T11:45:00", extendedProps: { barber: "Omar" } },
            ];
        },
    });
};

export const useReassignBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ bookingId, newBarberId, newBarberName }: { bookingId: string; newBarberId: string; newBarberName: string }) => {
            await apiDelay(500);
            return { bookingId, newBarberId, newBarberName };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success(`Booking reassigned to ${data.newBarberName}`);
        },
    });
};
