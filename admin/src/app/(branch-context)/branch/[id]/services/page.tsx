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
import { PlusIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { CheckCircle, XCircle, Power } from "lucide-react";
import Link from "next/link";
import { useServices, useUpdateService } from "@/hooks/api/useServiceQueries";
import { toast } from "react-hot-toast";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import { useParams } from "next/navigation";

export default function ServiceList() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: services, isLoading, isError } = useServices(branchId);
    const { mutate: updateService } = useUpdateService();
    const [isSubmitting, setIsSubmitting] = React.useState(false);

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
        setIsSubmitting(true);
        updateService({
            id: service.id,
            data: { isActive: !service.isActive } as any
        }, {
            onSuccess: () => {
                toast.success(`Service ${service.isActive ? 'deactivated' : 'activated'} successfully`);
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Services</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage your branch services, pricing and durations</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href={`/branch/${branchId}/services/add`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors w-full sm:w-auto"
                    >
                        <PlusIcon />
                        Add New Service
                    </Link>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[200px]">
                                    Service Name
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[120px]">
                                    Duration
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[100px]">
                                    Price
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400 min-w-[100px]">
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {services?.map((service: any) => (
                                <TableRow key={service.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                    <TableCell className="py-4 px-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800 dark:text-white">{service.name}</span>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                {service.isGlobal && (
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-brand-500">Global Service</span>
                                                )}
                                                <span className={`inline-flex items-center gap-0.5 text-[10px] uppercase font-bold ${service.isActive ? 'text-green-500' : 'text-red-500'}`}>
                                                    {service.isActive ? (
                                                        <><CheckCircle size={10} /> Active</>
                                                    ) : (
                                                        <><XCircle size={10} /> Inactive</>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-500 text-sm dark:text-gray-400">
                                        {service.duration}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-800 font-medium text-sm dark:text-white">
                                        ${service.price}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-end">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/branch/${branchId}/services/edit/${service.id}`}
                                                className={`p-2 text-gray-400 hover:text-brand-500 transition-colors ${service.isGlobal ? "pointer-events-none opacity-30" : ""}`}
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </Link>
                                            <button
                                                className={`p-2 rounded-lg transition-colors ${service.isActive
                                                    ? 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                                                    : 'text-green-500 hover:text-green-600 hover:bg-green-50'
                                                    }`}
                                                disabled={isSubmitting || service.isGlobal}
                                                onClick={() => handleToggleStatus(service)}
                                                title={service.isActive ? "Deactivate" : "Activate"}
                                            >
                                                <Power className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>

        </div>
    );
}
