"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PlusIcon } from "@/icons";
import { usePackages, useDeletePackage } from "@/hooks/api/usePackageQueries";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import { TrashBinIcon, PencilIcon } from "@/icons";
import { Package as PackageIcon, Globe } from "lucide-react";

export default function PackagesPage() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: packages, isLoading, isError } = usePackages(branchId);
    const { mutate: deletePackage } = useDeletePackage();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [packageToDelete, setPackageToDelete] = React.useState<string | null>(null);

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

    const handleDeleteClick = (id: string) => {
        setPackageToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (packageToDelete) {
            deletePackage(packageToDelete, {
                onSuccess: () => {
                    setIsDeleteModalOpen(false);
                    setPackageToDelete(null);
                }
            });
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
    };

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Service Packages</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage bundled services and custom pricing.</p>
                </div>
                <Link
                    href={`/branch/${branchId}/packages/add`}
                    className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white rounded-xl font-semibold hover:bg-brand-600 transition-all shadow-sm"
                >
                    <PlusIcon className="w-5 h-5" />
                    New Package
                </Link>
            </div>

            {/* Packages Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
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
                            <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider">
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {packages?.map((pkg: any) => (
                            <TableRow key={pkg.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                <TableCell className="py-5 px-6">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">{pkg.name}</span>
                                            {pkg.isGlobal && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-500 uppercase">
                                                    <Globe size={10} /> Global
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-400 mt-1 line-clamp-1">{pkg.description}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <div className="flex flex-wrap gap-2">
                                        {pkg.services?.map((service: any) => (
                                            <span
                                                key={service.id || service._id || service}
                                                className="px-2 py-1 bg-gray-100 dark:bg-white/10 text-[10px] font-bold text-gray-600 dark:text-gray-300 rounded uppercase tracking-tight"
                                            >
                                                {service.name || service}
                                            </span>
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell className="py-5 px-6">
                                    <span className="text-sm font-bold text-brand-500">{formatPrice(pkg.price)}</span>
                                </TableCell>
                                <TableCell className="py-5 px-6 text-end">
                                    <div className="flex justify-end gap-2">
                                        <Link
                                            href={`/branch/${branchId}/packages/edit/${pkg.id}`}
                                            className={`p-2 text-gray-400 hover:text-brand-500 transition-colors ${pkg.isGlobal ? "pointer-events-none opacity-30" : ""}`}
                                        >
                                            <PencilIcon className="w-5 h-5" />
                                        </Link>
                                        <button
                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"
                                            disabled={pkg.isGlobal}
                                            onClick={() => handleDeleteClick(pkg.id)}
                                        >
                                            <TrashBinIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Delete Modal */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} className="max-w-[400px] p-6">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-500/20 mb-4 p-0 leading-none shadow-sm overflow-hidden">
                        <TrashBinIcon className="h-8 w-8 text-red-600 dark:text-red-500 block m-0" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Delete Package?</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-8">
                        Are you sure you want to delete this package? This action cannot be undone.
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
