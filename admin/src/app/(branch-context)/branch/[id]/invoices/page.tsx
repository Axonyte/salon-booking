"use client";

import React from "react";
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
import { DownloadIcon, EyeIcon, SearchIcon } from "@/icons";
import { useInvoices } from "@/hooks/api/useInvoiceQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import FilterDatePicker from "@/components/common/FilterDatePicker";
import { useI18n } from "@/i18n/I18nProvider";

export default function InvoiceList() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();
    const { data: invoices, isLoading, isError } = useInvoices();

    const [statusFilter, setStatusFilter] = React.useState("All Status");
    const [methodFilter, setMethodFilter] = React.useState("All Methods");
    const [startDate, setStartDate] = React.useState("");
    const [endDate, setEndDate] = React.useState("");
    const [searchQuery, setSearchQuery] = React.useState("");

    const filteredInvoices = React.useMemo(() => {
        if (!invoices) return [];
        const q = searchQuery.trim().toLowerCase();
        return invoices.filter((invoice: { id: string; customer?: string; date?: string; status?: string; method?: string }) => {
            const matchesStatus =
                statusFilter === "All Status" || (invoice.status || "") === statusFilter;

            const matchesMethod =
                methodFilter === "All Methods" || (invoice.method || "") === methodFilter;

            const invoiceDateStr = invoice.date;
            const matchesSearch =
                !q ||
                String(invoice.id).toLowerCase().includes(q) ||
                String(invoice.customer || "").toLowerCase().includes(q) ||
                String(invoiceDateStr || "").includes(q);

            if (!invoiceDateStr) {
                const matchesDates = !startDate && !endDate;
                return matchesStatus && matchesMethod && matchesDates && matchesSearch;
            }

            const invoiceDate = new Date(invoiceDateStr);
            const matchesStartDate = !startDate || invoiceDate >= new Date(startDate);
            const matchesEndDate = !endDate || invoiceDate <= new Date(endDate);

            return matchesStatus && matchesMethod && matchesStartDate && matchesEndDate && matchesSearch;
        });
    }, [invoices, statusFilter, methodFilter, startDate, endDate, searchQuery]);

    const resetFilters = () => {
        setStatusFilter("All Status");
        setMethodFilter("All Methods");
        setStartDate("");
        setEndDate("");
        setSearchQuery("");
    };

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-full mx-auto">
                <div className="flex items-center justify-between">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <TableSkeleton rows={5} cols={7} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">{t("branchInvoices.loadError")}</div>;
    }

    return (
        <div className="space-y-6 max-w-full mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchInvoices.title")}
                subtitle={t("branchInvoices.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-sm font-medium text-brand-500 hover:text-brand-600 px-4 py-2.5 bg-brand-50 rounded-xl dark:bg-brand-500/10 transition-all border border-transparent hover:border-brand-200"
                        >
                            {t("branchInvoices.clearFilters")}
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors dark:bg-white/5 dark:border-gray-800 dark:text-gray-300"
                        >
                            <DownloadIcon />
                            {t("branchInvoices.exportCsv")}
                        </button>
                    </>
                }
            />

            <div className="p-6 border border-gray-200 rounded-2xl bg-white dark:bg-white/5 dark:border-gray-800 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchInvoices.status")}</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("branchInvoices.allStatus")}</option>
                            <option value="Paid">{t("branchInvoices.paid")}</option>
                            <option value="Unpaid">{t("branchInvoices.unpaid")}</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchInvoices.fromDate")}</label>
                        <FilterDatePicker
                            value={startDate}
                            onChange={setStartDate}
                            maxDate={endDate || undefined}
                            placeholder={t("branchInvoices.fromDatePlaceholder")}
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchInvoices.toDate")}</label>
                        <FilterDatePicker
                            value={endDate}
                            onChange={setEndDate}
                            minDate={startDate || undefined}
                            placeholder={t("branchInvoices.toDatePlaceholder")}
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchInvoices.method")}</label>
                        <select
                            value={methodFilter}
                            onChange={(e) => setMethodFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>{t("branchInvoices.allMethods")}</option>
                            <option value="Cash">{t("branchInvoices.cash")}</option>
                            <option value="Card">{t("branchInvoices.card")}</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider">{t("branchInvoices.search")}</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <SearchIcon className="w-5 h-5" />
                            </span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t("branchInvoices.searchPlaceholder")}
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    {t("branchInvoices.colInvoiceId")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    {t("branchInvoices.colCustomer")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    {t("branchInvoices.colDate")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchInvoices.colAmount")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchInvoices.colMethod")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchInvoices.colStatus")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchInvoices.colActions")}
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredInvoices.length > 0 ? (
                                filteredInvoices.map((invoice) => (
                                    <TableRow key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                        <TableCell className="py-4 px-4 font-bold text-gray-800 dark:text-white">
                                            {invoice.id}
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">
                                            {invoice.customer}
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                                            {invoice.date}
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-sm font-bold text-gray-800 dark:text-white">
                                            {formatAmount(invoice.amount)}
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                                            {invoice.method}
                                        </TableCell>
                                        <TableCell className="py-4 px-4">
                                            <Badge color={invoice.status === "Paid" ? "success" : "warning"}>
                                                {invoice.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-end">
                                            <div className="flex justify-end gap-2">
                                                <button title="View" className="p-2 text-gray-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-all dark:hover:bg-brand-500/10">
                                                    <EyeIcon className="w-5 h-5" />
                                                </button>
                                                <button title="Download PDF" className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all dark:hover:bg-white/10">
                                                    <DownloadIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-12 text-center text-gray-500 dark:text-gray-400">
                                        {t("branchInvoices.noInvoicesFound")}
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
