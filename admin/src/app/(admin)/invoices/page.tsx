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
import { DownloadIcon, EyeIcon, SearchIcon } from "@/icons";
import { useInvoices } from "@/hooks/api/useInvoiceQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";

export default function GlobalInvoicesPage() {
    const { data: invoices, isLoading, isError } = useInvoices();

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
                <div className="flex items-center justify-between">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <TableSkeleton rows={8} cols={7} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading invoices. Please try again.</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Global Invoices</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">View and manage payments across all branches</p>
                </div>
                <button className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 shadow-sm">
                    <DownloadIcon />
                    Export Global (CSV)
                </button>
            </div>

            <div className="relative mb-6">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <SearchIcon className="w-5 h-5" />
                </span>
                <input
                    type="text"
                    placeholder="Search invoices by ID, branch, customer or date..."
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none dark:bg-white/5 dark:border-gray-800 transition-all shadow-sm"
                />
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    Invoice ID
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Branch
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Customer
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    Date
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    Amount
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    Status
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {invoices && invoices.length > 0 ? (
                                invoices.map((invoice: any) => (
                                    <TableRow key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                        <TableCell className="py-4 px-6 font-bold text-gray-900 dark:text-white">
                                            #{invoice.id.slice(-6).toUpperCase()}
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            <span className="text-sm font-medium text-brand-600 dark:text-brand-400">{invoice.branchName || 'Main Branch'}</span>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-sm text-gray-700 dark:text-gray-300 font-medium">
                                            {invoice.customer || 'Guest'}
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-sm text-gray-500 dark:text-gray-400">
                                            {invoice.date || 'N/A'}
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-sm font-bold text-gray-900 dark:text-white">
                                            {invoice.amount}
                                        </TableCell>
                                        <TableCell className="py-4 px-6">
                                            <Badge color={invoice.status === "Paid" || invoice.status === "completed" ? "success" : "warning"}>
                                                {invoice.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-end">
                                            <div className="flex justify-end gap-1">
                                                <button title="View" className="p-2 text-gray-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-all dark:hover:bg-brand-500/10">
                                                    <EyeIcon className="w-5 h-5" />
                                                </button>
                                                <button title="Download PDF" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all dark:hover:bg-white/10">
                                                    <DownloadIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-12 text-center text-gray-500 dark:text-gray-400">
                                        No invoices matching your criteria were found.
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
