"use client";
import React from "react";

import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useBookings } from "@/hooks/api/useBookingQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";

export default function GlobalBookingsPage() {
    const { data: bookings, isLoading, isError } = useBookings();

    const [statusFilter, setStatusFilter] = React.useState("All Status");
    const [startDate, setStartDate] = React.useState("");
    const [endDate, setEndDate] = React.useState("");

    const filteredBookings = React.useMemo(() => {
        if (!bookings) return [];
        return bookings.filter((booking: any) => {
            const matchesStatus = statusFilter === "All Status" || (booking.status || booking.booking_status) === statusFilter;

            const bookingDateStr = booking.bookingDate || booking.booking_date || booking.date;
            if (!bookingDateStr) return true; // Keep it if we can't determine date

            const bookingDate = new Date(bookingDateStr);
            const matchesStartDate = !startDate || bookingDate >= new Date(startDate);
            const matchesEndDate = !endDate || bookingDate <= new Date(endDate);

            return matchesStatus && matchesStartDate && matchesEndDate;
        });
    }, [bookings, statusFilter, startDate, endDate]);

    const resetFilters = () => {
        setStatusFilter("All Status");
        setStartDate("");
        setEndDate("");
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <TableSkeleton rows={5} cols={7} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading bookings. Please try again.</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">All Bookings</h2>
                    <p className="text-sm text-gray-500 mt-1">View all appointments across all branches</p>
                </div>
                <button
                    onClick={resetFilters}
                    className="text-sm font-medium text-brand-500 hover:text-brand-600 px-4 py-2 bg-brand-50 rounded-lg dark:bg-brand-500/10 transition-all border border-transparent hover:border-brand-200"
                >
                    Clear All Filters
                </button>
            </div>

            {/* Filters Section */}
            <div className="p-6 border border-gray-200 rounded-2xl bg-white dark:bg-white/5 dark:border-gray-800 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Status */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>All Status</option>
                            <option>Soon</option>
                            <option>Ongoing</option>
                            <option>Completed</option>
                            <option>Cancelled</option>
                        </select>
                    </div>

                    {/* From Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">From Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 transition-all"
                        />
                    </div>

                    {/* To Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">To Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Bookings Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    Branch
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Booking ID
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Customer
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[200px]">
                                    Service & Barber
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                                    Date & Time
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    Amount
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    Status
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredBookings.map((booking: any) => (
                                <TableRow key={booking.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                    <TableCell className="py-4 px-6">
                                        <span className="text-sm font-bold text-brand-500 dark:text-brand-400">{booking.branchId?.name || booking.branch_id?.name || 'Main Branch'}</span>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <span className="text-sm font-bold text-gray-800 dark:text-white group-hover:text-brand-500 transition-colors uppercase">{booking.id}</span>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{booking.customerId?.name || booking.customer_id?.name || booking.customer || 'Guest'}</span>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.services?.[0]?.name || booking.service || 'Service'}</span>
                                            <span className="text-xs text-brand-500 font-medium">with {booking.barberId?.name || booking.barber_id?.name || booking.barber || 'Barber'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <div className="flex flex-col text-sm">
                                            <span className="text-gray-800 dark:text-white font-medium">{new Date(booking.bookingDate || booking.booking_date || booking.date).toLocaleDateString()}</span>
                                            <span className="text-gray-500 text-xs font-normal">{booking.startTime || booking.start_time} - {booking.endTime || booking.end_time}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">AED {booking.price || (booking.services?.[0]?.price || 0)}</span>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <Badge color={
                                            (booking.status || booking.booking_status) === "Completed" ? "success" :
                                                (booking.status || booking.booking_status) === "Ongoing" ? "primary" :
                                                    (booking.status || booking.booking_status) === "Cancelled" ? "error" : "warning"
                                        }>
                                            {booking.status || booking.booking_status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredBookings.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-16 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400">
                                                <span className="text-xl">!</span>
                                            </div>
                                            <p className="text-gray-500 font-medium">No bookings found</p>
                                            <p className="text-gray-400 text-xs">Try adjusting your filters or clearing them all.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
