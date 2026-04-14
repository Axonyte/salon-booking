"use client";
import React from "react";
import Link from "next/link";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useBookings } from "@/hooks/api/useBookingQueries";
import { useBranches } from "@/hooks/api/useBranchQueries";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import FilterDatePicker from "@/components/common/FilterDatePicker";
import { downloadBookingsCsv } from "@/utils/exportBookingsCsv";
import { useI18n } from "@/i18n/I18nProvider";

export default function GlobalBookingsPage() {
    const { t } = useI18n();
    const { formatAmount } = useAmountDisplay();
    const { data: bookings, isLoading: isBookingsLoading, isError } = useBookings();
    const { data: allBranches, isLoading: isBranchesLoading } = useBranches();

    const [branchFilter, setBranchFilter] = React.useState(() => t("globalBookings.allBranches"));
    const [statusFilter, setStatusFilter] = React.useState("All Status");
    const [customerNameFilter, setCustomerNameFilter] = React.useState("");
    const [barberNameFilter, setBarberNameFilter] = React.useState("");
    const [startDate, setStartDate] = React.useState("");
    const [endDate, setEndDate] = React.useState("");

    const isLoading = isBookingsLoading || isBranchesLoading;

    const branches = React.useMemo(() => {
        if (!allBranches) return [t("globalBookings.allBranches")];
        return [t("globalBookings.allBranches"), ...allBranches.map((b: any) => b.name)];
    }, [allBranches, t]);

    const filteredBookings = React.useMemo(() => {
        if (!bookings) return [];
        const customerQ = customerNameFilter.trim().toLowerCase();
        const barberQ = barberNameFilter.trim().toLowerCase();

        return bookings.filter((booking: any) => {
            const matchesStatus = statusFilter === "All Status" || (booking.status || booking.booking_status) === statusFilter;

            const branchName = booking.branch?.name || t("globalBookings.mainBranch");
            const matchesBranch = branchFilter === t("globalBookings.allBranches") || branchName === branchFilter;

            const customerName = (booking.customer?.name || booking.customer?.full_name || booking.customerName || t("globalBookings.guest")).toLowerCase();
            const matchesCustomer = !customerQ || customerName.includes(customerQ);

            const barberName = (booking.barber?.name || booking.barber_id?.name || "").toLowerCase();
            const matchesBarber = !barberQ || barberName.includes(barberQ);

            const bookingDateStr = booking.bookingDate || booking.booking_date || booking.date;
            let matchesDates = true;
            if (bookingDateStr) {
                const bookingDate = new Date(bookingDateStr);
                const matchesStartDate = !startDate || bookingDate >= new Date(startDate);
                const matchesEndDate = !endDate || bookingDate <= new Date(endDate);
                matchesDates = matchesStartDate && matchesEndDate;
            }

            return matchesStatus && matchesBranch && matchesCustomer && matchesBarber && matchesDates;
        });
    }, [bookings, statusFilter, branchFilter, customerNameFilter, barberNameFilter, startDate, endDate]);

    const resetFilters = () => {
        setStatusFilter("All Status");
        setBranchFilter(t("globalBookings.allBranches"));
        setCustomerNameFilter("");
        setBarberNameFilter("");
        setStartDate("");
        setEndDate("");
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <PageBreadcrumb pageTitle={t("globalBookings.title")} />
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <TableSkeleton rows={5} cols={7} />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="space-y-6">
                <PageBreadcrumb pageTitle={t("globalBookings.title")} />
                <div className="p-10 text-center text-red-500">{t("globalBookings.loadError")}</div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-full mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <PageBreadcrumb pageTitle={t("globalBookings.title")} />
                    <p className="text-sm text-gray-500 dark:text-gray-400 -mt-4 font-medium">
                        {t("globalBookings.subtitle")}
                    </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                    <button
                        type="button"
                        onClick={() =>
                            downloadBookingsCsv(filteredBookings as Record<string, unknown>[], {
                                includeBranch: true,
                            })
                        }
                        className="flex-1 sm:flex-none text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 px-4 py-2 bg-white dark:bg-white/5 rounded-lg border border-gray-200 dark:border-gray-700 transition-all"
                    >
                        {t("globalBookings.exportCsv")}
                    </button>
                    <button
                        onClick={resetFilters}
                        className="flex-1 sm:flex-none text-sm font-medium text-brand-500 hover:text-brand-600 px-4 py-2 bg-brand-50 rounded-lg dark:bg-brand-500/10 transition-all border border-transparent hover:border-brand-200"
                    >
                        {t("globalBookings.clearFilters")}
                    </button>
                    <Link
                        href="/bookings/create"
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-brand-500/20"
                    >
                        {t("globalBookings.createBooking")}
                    </Link>
                </div>
            </div>

            {/* Filters Section */}
            <div className="p-6 border border-gray-200 rounded-2xl bg-white dark:bg-white/5 dark:border-gray-800 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Status */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.status")}</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("globalBookings.allStatus")}</option>
                            <option value="confirmed">Soon</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    {/* From Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.fromDate")}</label>
                        <FilterDatePicker
                            value={startDate}
                            onChange={setStartDate}
                            maxDate={endDate || undefined}
                            placeholder={t("globalBookings.fromDatePlaceholder")}
                        />
                    </div>

                    {/* To Date */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.toDate")}</label>
                        <FilterDatePicker
                            value={endDate}
                            onChange={setEndDate}
                            minDate={startDate || undefined}
                            placeholder={t("globalBookings.toDatePlaceholder")}
                        />
                    </div>

                    {/* Branch Filter */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.branch")}</label>
                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            {branches.map(branch => (
                                <option key={branch} value={branch}>{branch}</option>
                            ))}
                        </select>
                    </div>

                    {/* Customer name */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.customerName")}</label>
                        <input
                            type="search"
                            value={customerNameFilter}
                            onChange={(e) => setCustomerNameFilter(e.target.value)}
                            placeholder={t("globalBookings.searchCustomer")}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                            autoComplete="off"
                        />
                    </div>

                    {/* Barber name */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("globalBookings.barberName")}</label>
                        <input
                            type="search"
                            value={barberNameFilter}
                            onChange={(e) => setBarberNameFilter(e.target.value)}
                            placeholder={t("globalBookings.searchBarber")}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                            autoComplete="off"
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
                                    {t("globalBookings.branch")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    {t("globalBookings.bookingId")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    {t("globalBookings.customer")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[200px]">
                                    {t("globalBookings.serviceBarber")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                                    {t("globalBookings.dateTime")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("globalBookings.amount")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    {t("globalBookings.status")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("globalBookings.actions")}
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredBookings.map((booking: any) => {
                                const branchId = booking.branch?.id || booking.branch?._id || booking.branchId || booking.branch_id;
                                const branchName = booking.branch?.name || t("globalBookings.mainBranch");

                                return (
                                    <TableRow key={booking.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                        <TableCell className="py-4 px-6">
                                            <span className="text-sm font-bold text-brand-500 dark:text-brand-400">{branchName}</span>
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            <Link
                                                href={`/branch/${branchId}/bookings/${booking.id}`}
                                                className="text-sm font-bold text-gray-800 dark:text-white hover:text-brand-500 transition-colors uppercase"
                                            >
                                                {booking.id}
                                            </Link>
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            {(() => {
                                                const customer = booking.customer;
                                                const cid = customer?.id || customer?._id;
                                                const cName = customer?.name || customer?.full_name || booking.customerName || t("globalBookings.guest");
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
                                                <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.services?.[0]?.name || booking.service || t("globalBookings.service")}</span>
                                                <span className="text-xs text-brand-500 font-medium">{t("globalBookings.withBarber", { name: booking.barber?.name || booking.barber_id?.name || t("globalBookings.barber") })}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            <div className="flex flex-col text-sm">
                                                <span className="text-gray-800 dark:text-white font-medium">{new Date(booking.bookingDate || booking.booking_date || booking.date).toLocaleDateString()}</span>
                                                <span className="text-gray-500 text-xs font-normal">{booking.startTime || booking.start_time} - {booking.endTime || booking.end_time}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">{formatAmount(booking.price || (booking.services?.[0]?.price || 0))}</span>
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
                                        <TableCell className="py-4 px-6 text-end">
                                            <Link
                                                href={`/branch/${branchId}/bookings/${booking.id}`}
                                                className="inline-flex items-center justify-center px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-all shadow-sm hover:shadow-brand-500/20"
                                            >
                                                {t("globalBookings.view")}
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {filteredBookings.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="py-16 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400">
                                                <span className="text-xl">!</span>
                                            </div>
                                            <p className="text-gray-500 font-medium">{t("globalBookings.noBookings")}</p>
                                            <p className="text-gray-400 text-xs">{t("globalBookings.noBookingsHint")}</p>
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
