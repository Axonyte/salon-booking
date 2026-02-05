"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { bookingService } from "@/services/booking.service";

export const useBookings = (branchId?: string) => {
    return useQuery({
        queryKey: ["bookings", branchId],
        queryFn: () => bookingService.getAll(branchId),
    });
};

export const useBooking = (id: string) => {
    return useQuery({
        queryKey: ["booking", id],
        queryFn: () => bookingService.getOne(id),
        enabled: !!id,
    });
};


export const useUpdateBookingStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            bookingService.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking status updated.");
        },
    });
};

export const useReassignBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, newBarberId, note }: { id: string; newBarberId: string; note?: string }) =>
            bookingService.reassign(id, newBarberId, note),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking reassigned successfully");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to reassign booking");
        }
    });
};

export const useRescheduleBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            bookingService.reschedule(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking rescheduled successfully");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to reschedule booking");
        }
    });
};
export const useCreateBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => bookingService.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
            toast.success("Booking created successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create booking");
        }
    });
};
