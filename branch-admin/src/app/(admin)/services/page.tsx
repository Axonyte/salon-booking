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
import { PlusIcon, PencilIcon } from "@/icons";
import Link from "next/link";
import { useServices, useUpdateService } from "@/hooks/api/useServiceQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import { toast } from "react-hot-toast";
import Switch from "@/components/ui/switch/Switch";

export default function ServiceList() {
    const { data: services, isLoading, isError } = useServices();
    const { mutate: updateService } = useUpdateService();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <TableSkeleton rows={5} cols={5} />
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading services. Please try again.</div>;
    }

    const handleToggleStatus = (service: any) => {
        if (service.isGlobal) return;
        const serviceId = service.id || service._id;
        updateService({
            id: serviceId,
            data: { isActive: !service.isActive }
        }, {
            onSuccess: () => {
                toast.success(`Service ${!service.isActive ? 'activated' : 'deactivated'} successfully`);
            }
        });
    };

    return (
        <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Services</h2>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Manage your branch services, pricing and durations</p>
                </div>
                {/* <div className="flex gap-3">
                    <Link
                        href="/services/add"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-brand-600 transition-colors"
                    >
                        <PlusIcon />
                        <span className="hidden sm:inline">Add New Service</span>
                        <span className="sm:hidden">Add</span>
                    </Link>
                </div> */}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Service Name
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Status
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Duration
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Price
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400">
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {services?.map((service: any) => {
                            const serviceId = service.id || service._id;
                            return (
                                <TableRow key={serviceId} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                    <TableCell className="py-4 px-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800 dark:text-white">{service.name}</span>
                                            {service.isGlobal && (
                                                <span className="text-[10px] uppercase tracking-wider font-bold text-brand-500 mt-0.5">Global Service</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-4">
                                        <Badge color={service.isActive ? "success" : "light"}>
                                            {service.isActive ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-500 text-sm dark:text-gray-400">
                                        {service.duration} mins
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-800 font-medium text-sm dark:text-white">
                                        AED {service.price}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-end">
                                        <div className="flex justify-end gap-3 items-center">
                                            <Switch
                                                checked={service.isActive}
                                                onChange={() => handleToggleStatus(service)}
                                                disabled={service.isGlobal}
                                            />
                                            <Link
                                                href={`/services/edit/${serviceId}`}
                                                className={`p-2 text-gray-400 hover:text-brand-500 transition-colors ${service.isGlobal ? "pointer-events-none opacity-30" : ""}`}
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </Link>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
