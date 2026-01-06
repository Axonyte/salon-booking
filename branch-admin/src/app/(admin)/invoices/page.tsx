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

export default function InvoiceList() {
    const { data: invoices, isLoading, isError } = useInvoices();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <TableSkeleton rows={5} cols={7} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading invoices. Please try again.</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Invoices</h2>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">View and manage branch payments and receipts</p>
                </div>
                <button className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 w-fit">
                    <DownloadIcon />
                    <span className="hidden sm:inline">Export All (CSV)</span>
                    <span className="sm:hidden">Export</span>
                </button>
            </div>

            <div className="relative mb-6">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <SearchIcon className="w-5 h-5" />
                </span>
                <input
                    type="text"
                    placeholder="Search invoices by ID, customer or date..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 outline-none dark:bg-white/5 dark:border-gray-800"
                />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Invoice ID
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Customer
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Date
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Amount
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Method
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Status
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400">
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {invoices?.map((invoice: any) => (
                            <TableRow key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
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
                                    {invoice.amount}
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
                                        <button title="View" className="p-2 text-gray-400 hover:text-brand-500">
                                            <EyeIcon className="w-5 h-5" />
                                        </button>
                                        <button title="Download PDF" className="p-2 text-gray-400 hover:text-gray-600">
                                            <DownloadIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
