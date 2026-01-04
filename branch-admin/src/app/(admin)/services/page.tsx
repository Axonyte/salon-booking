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
import Link from "next/link";
import { useServices, useDeleteService } from "@/hooks/api/useServiceQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

export default function ServiceList() {
    const { data: services, isLoading, isError } = useServices();
    const { mutate: deleteService } = useDeleteService();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [serviceToDelete, setServiceToDelete] = React.useState<string | null>(null);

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

    const handleDeleteClick = (id: string) => {
        setServiceToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (serviceToDelete) {
            deleteService(serviceToDelete, {
                onSuccess: () => {
                    setIsDeleteModalOpen(false);
                    setServiceToDelete(null);
                }
            });
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Services</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage your branch services, pricing and durations</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/services/add"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
                    >
                        <PlusIcon />
                        Add New Service
                    </Link>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Service Name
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
                                    <TableCell className="py-4 px-4 text-gray-500 text-sm dark:text-gray-400">
                                        {service.duration} mins
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-800 font-medium text-sm dark:text-white">
                                        ${service.price}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-end">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/services/edit/${serviceId}`}
                                                className={`p-2 text-gray-400 hover:text-brand-500 transition-colors ${service.isGlobal ? "pointer-events-none opacity-30" : ""}`}
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </Link>
                                            <button
                                                className="p-2 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"
                                                disabled={service.isGlobal}
                                                onClick={() => handleDeleteClick(serviceId)}
                                            >
                                                <TrashBinIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} className="max-w-[400px] p-6">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-500/20 mb-4 p-0 leading-none shadow-sm overflow-hidden">
                        <TrashBinIcon className="h-8 w-8 text-red-600 dark:text-red-500 block m-0" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Delete Service?</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-8">
                        Are you sure you want to delete this service? This action cannot be undone.
                    </p>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmDelete}
                            className="flex-1 bg-red-600 hover:bg-red-700 !text-white border-transparent"
                        >
                            Delete
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
