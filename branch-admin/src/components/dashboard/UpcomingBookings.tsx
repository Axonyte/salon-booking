"use client";

import React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { useUpcomingBookings } from "@/hooks/api/useDashboardQueries";
import TableSkeleton from "../ui/skeleton/TableSkeleton";
import Link from "next/link";

export const UpcomingBookings = () => {
    const { data: bookings, isLoading } = useUpcomingBookings();

    if (isLoading) return <TableSkeleton rows={4} cols={5} />;

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex flex-col gap-2 px-4 py-3 sm:px-6 sm:py-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 dark:border-gray-800">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white/90">
                    Upcoming Bookings
                </h3>
                <Link href="/bookings" className="text-xs sm:text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors">
                    See all →
                </Link>
            </div>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-b bg-gray-50/50 dark:bg-white/5">
                        <TableRow>
                            <TableCell isHeader className="py-2.5 sm:py-3 px-3 sm:px-4 font-semibold text-gray-500 text-start text-[10px] sm:text-xs uppercase tracking-wider dark:text-gray-400">
                                Customer
                            </TableCell>
                            <TableCell isHeader className="py-2.5 sm:py-3 px-3 sm:px-4 font-semibold text-gray-500 text-start text-[10px] sm:text-xs uppercase tracking-wider dark:text-gray-400 hidden sm:table-cell">
                                Barber
                            </TableCell>
                            <TableCell isHeader className="py-2.5 sm:py-3 px-3 sm:px-4 font-semibold text-gray-500 text-start text-[10px] sm:text-xs uppercase tracking-wider dark:text-gray-400">
                                Service
                            </TableCell>
                            <TableCell isHeader className="py-2.5 sm:py-3 px-3 sm:px-4 font-semibold text-gray-500 text-start text-[10px] sm:text-xs uppercase tracking-wider dark:text-gray-400">
                                Time
                            </TableCell>
                            <TableCell isHeader className="py-2.5 sm:py-3 px-3 sm:px-4 font-semibold text-gray-500 text-start text-[10px] sm:text-xs uppercase tracking-wider dark:text-gray-400">
                                Status
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {bookings?.map((booking: any) => (
                            <TableRow key={booking.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                <TableCell className="py-2.5 sm:py-3 px-3 sm:px-4">
                                    <div className="flex items-center gap-2 sm:gap-3">
                                        <div className="h-8 w-8 sm:h-10 sm:w-10 overflow-hidden rounded-full flex-shrink-0">
                                            <div className="w-full h-full bg-brand-50 flex items-center justify-center text-brand-500 text-[10px] sm:text-xs font-bold uppercase dark:bg-brand-500/10">
                                                {booking.customer ? booking.customer.split(' ').map((n: string) => n[0]).join('') : 'G'}
                                            </div>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-800 text-xs sm:text-sm dark:text-white/90 truncate">
                                                {booking.customer}
                                            </p>
                                            <p className="text-[10px] text-brand-500 sm:hidden truncate">
                                                {booking.barber}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="py-2.5 sm:py-3 px-3 sm:px-4 text-gray-600 text-xs sm:text-sm dark:text-gray-400 hidden sm:table-cell">
                                    {booking.barber}
                                </TableCell>
                                <TableCell className="py-2.5 sm:py-3 px-3 sm:px-4">
                                    <span className="text-gray-700 text-xs sm:text-sm dark:text-gray-300 font-medium">
                                        {booking.service}
                                    </span>
                                </TableCell>
                                <TableCell className="py-2.5 sm:py-3 px-3 sm:px-4">
                                    <div className="text-xs sm:text-sm">
                                        <span className="text-gray-800 dark:text-white font-medium block">
                                            {booking.start_time}
                                        </span>
                                        <span className="text-[10px] sm:text-xs text-gray-400">
                                            {new Date(booking.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell className="py-2.5 sm:py-3 px-3 sm:px-4">
                                    <Badge
                                        size="sm"
                                        color={
                                            booking.status === "completed" || booking.status === "paid"
                                                ? "success"
                                                : booking.status === "start"
                                                    ? "primary"
                                                    : booking.status === "cancelled"
                                                        ? "error"
                                                        : "warning"
                                        }
                                    >
                                        {booking.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};
