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
import { useI18n } from "@/i18n/I18nProvider";

export const UpcomingBookings = ({ branchId }: { branchId: string }) => {
    const { data: bookings, isLoading } = useUpcomingBookings(branchId);
    const { t } = useI18n();

    if (isLoading) return <TableSkeleton rows={4} cols={5} />;

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
            <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                        {t("dashboard.upcomingBookings")}
                    </h3>
                </div>
                <Link href={`/branch/${branchId}/bookings`} className="text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors">
                    {t("dashboard.seeAllBookings")}
                </Link>
            </div>
            <div className="max-w-full overflow-x-auto">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 min-w-[150px]">
                                {t("dashboard.customer")}
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 min-w-[120px]">
                                {t("dashboard.barber")}
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 min-w-[120px]">
                                {t("dashboard.service")}
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 min-w-[150px]">
                                {t("dashboard.time")}
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400 min-w-[100px]">
                                {t("dashboard.status")}
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-end text-theme-xs dark:text-gray-400 min-w-[80px]">
                                {t("dashboard.action")}
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {bookings?.map((booking: any) => (
                            <TableRow key={booking.id}>
                                <TableCell className="py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 overflow-hidden rounded-full">
                                            <div className="w-full h-full bg-brand-50 flex items-center justify-center text-brand-500 text-xs font-bold uppercase transition-colors hover:bg-brand-100">
                                                {booking.customer ? booking.customer.split(' ').map((n: string) => n[0]).join('') : 'G'}
                                            </div>
                                        </div>
                                        <div>
                                            {(() => {
                                                const cid = booking.customerId?._id || booking.customerId?.id || (typeof booking.customerId === 'string' ? booking.customerId : null) || booking.customer_id?._id || booking.customer_id?.id || (typeof booking.customer_id === 'string' ? booking.customer_id : null);
                                                return cid ? (
                                                    <Link
                                                        href={`/customers/${cid}`}
                                                        className="font-medium text-gray-800 text-theme-sm dark:text-white/90 hover:text-brand-500 transition-colors"
                                                    >
                                                        {booking.customer}
                                                    </Link>
                                                ) : (
                                                    <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                                                        {booking.customer}
                                                    </p>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    {booking.barber}
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    {booking.service}
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    <Link
                                        href={`/branch/${branchId}/bookings/${booking.id}`}
                                        className="hover:text-brand-500 transition-colors"
                                    >
                                        {new Date(booking.time).toLocaleDateString()} {booking.start_time}
                                    </Link>
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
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
                                <TableCell className="py-3 text-end">
                                    <Link
                                        href={`/branch/${branchId}/bookings/${booking.id}`}
                                        className="inline-flex items-center justify-center px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white text-[10px] font-bold rounded-lg transition-all shadow-sm"
                                    >
                                        {t("dashboard.view")}
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};
