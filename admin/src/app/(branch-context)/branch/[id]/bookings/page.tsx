"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useBookings } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import { useServices } from "@/hooks/api/useServiceQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import FilterDatePicker from "@/components/common/FilterDatePicker";
import { downloadBookingsCsv } from "@/utils/exportBookingsCsv";
import { useI18n } from "@/i18n/I18nProvider";

function branchIdFromParams(id: string | string[] | undefined): string {
    if (typeof id === "string") return id;
    if (Array.isArray(id) && id[0]) return id[0];
    return "";
}

export default function BookingsHistory() {
    const params = useParams();
    const branchId = branchIdFromParams(params?.id);
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";

    const { data: bookings, isLoading, isError } = useBookings(branchId || undefined);
    const { data: barbers } = useBarbers();
    const { data: services } = useServices();
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();

    const [statusFilter, setStatusFilter] = React.useState("All Status");
    const [barberFilter, setBarberFilter] = React.useState("All Barbers");
    const [serviceFilter, setServiceFilter] = React.useState("All Services");
    const [startDate, setStartDate] = React.useState("");
    const [endDate, setEndDate] = React.useState("");

    const filteredBookings = React.useMemo(() => {
        if (!bookings) return [];
        return bookings.filter((booking: any) => {
            const bBarber = booking.barber?.name || booking.barber || 'Unknown';
            const bService = booking.services?.[0]?.name || booking.service || 'Unknown';

            const matchesStatus = statusFilter === "All Status" || booking.status === statusFilter;
            const matchesBarber = barberFilter === "All Barbers" || bBarber === barberFilter;
            const matchesService = serviceFilter === "All Services" || bService === serviceFilter;

            const bookingDate = new Date(booking.bookingDate || booking.booking_date || booking.date);
            const matchesStartDate = !startDate || bookingDate >= new Date(startDate);
            const matchesEndDate = !endDate || bookingDate <= new Date(endDate);

            return matchesStatus && matchesBarber && matchesService && matchesStartDate && matchesEndDate;
        });
    }, [bookings, statusFilter, barberFilter, serviceFilter, startDate, endDate]);

    const resetFilters = () => {
        setStatusFilter("All Status");
        setBarberFilter("All Barbers");
        setServiceFilter("All Services");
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
        return <div className="p-10 text-center text-red-500">{t("branchBookings.loadError")}</div>;
    }

    return (
        <div className="space-y-6 max-w-full mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchBookings.title")}
                subtitle={t("branchBookings.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <>
                        <button
                            type="button"
                            onClick={() =>
                                downloadBookingsCsv(filteredBookings as Record<string, unknown>[], {
                                    includeBranch: false,
                                })
                            }
                            className="text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 px-4 py-2 bg-white dark:bg-white/5 rounded-lg border border-gray-200 dark:border-gray-700 transition-all"
                        >
                            {t("branchBookings.exportCsv")}
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-sm font-medium text-brand-500 hover:text-brand-600 px-4 py-2 bg-brand-50 rounded-lg dark:bg-brand-500/10 transition-all border border-transparent hover:border-brand-200"
                        >
                            {t("branchBookings.clearFilters")}
                        </button>
                    </>
                }
            />

            {/* Filters Section */}
            <div className="p-6 border border-gray-200 rounded-2xl bg-white dark:bg-white/5 dark:border-gray-800 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Status */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchBookings.status")}</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("branchBookings.allStatus")}</option>
                            <option>Soon</option>
                            <option>Ongoing</option>
                            <option>Completed</option>
                            <option>Cancelled</option>
                        </select>
                    </div>

                    {/* Barber */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchBookings.barber")}</label>
                        <select
                            value={barberFilter}
                            onChange={(e) => setBarberFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("branchBookings.allBarbers")}</option>
                            {barbers?.map((b: any) => (
                                <option key={b.id} value={b.name}>{b.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Service */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchBookings.serviceType")}</label>
                        <select
                            value={serviceFilter}
                            onChange={(e) => setServiceFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("branchBookings.allServices")}</option>
                            {services?.map((s: any) => (
                                <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* From Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchBookings.fromDate")}</label>
                        <FilterDatePicker
                            value={startDate}
                            onChange={setStartDate}
                            maxDate={endDate || undefined}
                            placeholder={t("branchBookings.fromDatePlaceholder")}
                        />
                    </div>

                    {/* To Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchBookings.toDate")}</label>
                        <FilterDatePicker
                            value={endDate}
                            onChange={setEndDate}
                            minDate={startDate || undefined}
                            placeholder={t("branchBookings.toDatePlaceholder")}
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
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    {t("branchBookings.colBookingId")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    {t("branchBookings.colCustomer")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[200px]">
                                    {t("branchBookings.colServiceBarber")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                                    {t("branchBookings.colDateTime")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchBookings.colAmount")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    {t("branchBookings.colStatus")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchBookings.colActions")}
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredBookings.map((booking: any) => (
                                <TableRow key={booking.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                    <TableCell className="py-4 px-6">
                                        <Link href={`/branch/${branchId}/bookings/${booking.id}`} className="text-sm font-bold text-gray-800 dark:text-white hover:text-brand-500 transition-colors uppercase">
                                            {booking.id}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        {(() => {
                                            const customer = booking.customer;
                                            const cid = customer?.id || customer?._id || booking.customerId?._id || booking.customerId?.id || (typeof booking.customerId === 'string' ? booking.customerId : null) || booking.customer_id?._id || booking.customer_id?.id || (typeof booking.customer_id === 'string' ? booking.customer_id : null);
                                            const cName = customer?.name || customer?.full_name || booking.customerName || 'Guest';
                                            return cid ? (
                                                <Link href={`/customers/${cid}`} className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-500 transition-colors">
                                                    {cName}
                                                </Link>
                                            ) : (
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{cName}</span>
                                            );
                                        })()}
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.services?.[0]?.name || booking.service || 'Service'}</span>
                                            <span className="text-xs text-brand-500 font-medium">{t("branchBookings.with")} {booking.barber?.name || booking.barber || 'Barber'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <div className="flex flex-col text-sm">
                                            <span className="text-gray-800 dark:text-white font-medium">{booking.date}</span>
                                            <span className="text-gray-500 text-xs font-normal">{booking.startTime} - {booking.endTime}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                                            {(() => {
                                                const totalAmount = booking.price ?? booking.services?.reduce((acc: number, s: any) => {
                                                    const p = typeof s.price === 'string' ? s.price.replace(/[^0-9.-]/g, '') : s.price;
                                                    return acc + Number(p);
                                                }, 0) ?? 0;
                                                return formatAmount(totalAmount);
                                            })()}
                                        </span>
                                    </TableCell>
                                    <TableCell className="py-4 px-6">
                                        <Badge color={
                                            booking.status === "Completed" ? "success" :
                                                booking.status === "Ongoing" ? "primary" :
                                                    booking.status === "Cancelled" ? "error" : "warning"
                                        }>
                                            {booking.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="py-4 px-6 text-end">
                                        <Link
                                            href={`/branch/${branchId}/bookings/${booking.id}`}
                                            className="inline-flex items-center justify-center px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-all shadow-sm hover:shadow-brand-500/20"
                                        >
                                            {t("branchBookings.view")}
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredBookings.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-16 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400">
                                                <span className="text-xl">!</span>
                                            </div>
                                            <p className="text-gray-500 font-medium">{t("branchBookings.noBookings")}</p>
                                            <p className="text-gray-400 text-xs">{t("branchBookings.noBookingsDesc")}</p>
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
