import axiosInstance from "@/api/axios";

export const bookingService = {
    getAll: async () => {
        const response = await axiosInstance.get(`/branch-admin/bookings`);
        return (response.data || []).map((b: any) => bookingService.normalize(b));
    },

    getOne: async (id: string) => {
        const response = await axiosInstance.get(`/branch-admin/bookings/${id}`);
        return bookingService.normalize(response.data);
    },

    updateStatus: async (id: string, status: string) => {
        const response = await axiosInstance.put(`/branch-admin/bookings/${id}/status`, { status });
        return bookingService.normalize(response.data);
    },

    reassign: async (id: string, newBarberId: string, note?: string) => {
        const response = await axiosInstance.put(`/branch-admin/bookings/${id}/reassign`, {
            barberId: newBarberId, // Backend expects barberId not newBarberId based on controller
            note
        });
        return response.data;
    },

    reschedule: async (id: string, data: any) => {
        const response = await axiosInstance.put(`/branch-admin/bookings/${id}/reschedule`, data);
        return bookingService.normalize(response.data);
    },

    normalize: (booking: any): any => {
        if (!booking) return booking;

        const id = booking.id || booking._id;
        const customer = booking.customerId?.full_name || booking.customer_id?.full_name || booking.customerId?.name || booking.customer_id?.name || "Unknown Customer";
        const barber = booking.barberId?.name || booking.barber_id?.name || "Not Assigned";
        const date = booking.bookingDate || booking.booking_date;
        const startTime = booking.startTime || booking.start_time;
        const endTime = booking.endTime || booking.end_time;
        const status = booking.status || booking.booking_status;

        return {
            ...booking,
            id,
            customer,
            barber,
            date: date ? new Date(date).toLocaleDateString() : "N/A",
            startTime: startTime || "N/A",
            endTime: endTime || "N/A",
            price: `USD ${booking.services?.[0]?.price || booking.packages?.[0]?.price || 0}`,
            status: status ? status.charAt(0).toUpperCase() + status.slice(1) : "Soon",
            service: booking.services?.[0]?.name || booking.packages?.[0]?.name || "N/A",
        };
    }
};
