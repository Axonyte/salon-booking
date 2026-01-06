"use client";
import React from "react";
import Link from "next/link";
import { PlusIcon } from "@/icons";
import { usePackages, useTogglePackageStatus } from "@/hooks/api/usePackageQueries";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import Switch from "@/components/ui/switch/Switch";

export default function PackagesPage() {
    const { data: packages, isLoading, isError } = usePackages();
    const { mutate: toggleStatus } = useTogglePackageStatus();

    const handleStatusToggle = (pkg: any) => {
        if (pkg.isGlobal) return;
        toggleStatus({ id: pkg.id, isActive: !pkg.isActive });
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center px-6 pt-6">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <TableSkeleton rows={5} cols={5} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading packages.</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Service Packages</h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">Manage bundled services and custom pricing.</p>
                </div>
                <Link
                    href="/packages/add"
                    className="flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-brand-500 text-white rounded-xl font-semibold hover:bg-brand-600 transition-all shadow-sm text-xs sm:text-sm w-fit"
                >
                    <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">New Package</span>
                    <span className="sm:hidden">Add</span>
                </Link>
            </div>

            {/* Packages Table */}
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider">
                                Package Details
                            </TableCell>
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider">
                                Included Services
                            </TableCell>
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider">
                                Price
                            </TableCell>
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider">
                                Status
                            </TableCell>
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider">
                                Visible to Customers
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {packages?.map((pkg: any) => (
                            <TableRow key={pkg.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                <TableCell className="py-5 px-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-800 dark:text-white">{pkg.name}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-400 line-clamp-1">{pkg.description}</span>
                                            {pkg.isGlobal && (
                                                <span className="text-[10px] uppercase font-bold text-brand-500 whitespace-nowrap">Global</span>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <div className="flex flex-wrap gap-2">
                                        {pkg.services.map((service: string) => (
                                            <span
                                                key={service}
                                                className="px-2 py-1 bg-gray-100 dark:bg-white/10 text-[10px] font-bold text-gray-600 dark:text-gray-300 rounded uppercase tracking-tight"
                                            >
                                                {service}
                                            </span>
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <span className="text-sm font-bold text-brand-500">AED {pkg.price}</span>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <Badge color={pkg.isActive ? "success" : "light"}>
                                        {pkg.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <Switch
                                        checked={pkg.isActive}
                                        onChange={() => handleStatusToggle(pkg)}
                                        disabled={pkg.isGlobal}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
