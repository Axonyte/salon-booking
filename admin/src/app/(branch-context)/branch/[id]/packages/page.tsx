"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PlusIcon } from "@/icons";
import { usePackages, useUpdatePackage } from "@/hooks/api/usePackageQueries";
import { toast } from "react-hot-toast";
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
import { Package as PackageIcon, Globe, CheckCircle, XCircle, Power } from "lucide-react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

export default function PackagesPage() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();
    const { data: packages, isLoading, isError } = usePackages(branchId);
    const { mutate: updatePackage } = useUpdatePackage();
    const [isSubmitting, setIsSubmitting] = React.useState(false);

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
        return <div className="p-10 text-center text-red-500">{t("branchPackages.loadError")}</div>;
    }

    const handleToggleStatus = (pkg: any) => {
        setIsSubmitting(true);
        updatePackage({
            id: pkg.id,
            data: { isActive: !pkg.isActive }
        }, {
            onSuccess: () => {
                toast.success(`Package ${pkg.isActive ? 'deactivated' : 'activated'} successfully`);
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchPackages.title")}
                subtitle={t("branchPackages.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <Link
                        href={`/branch/${branchId}/packages/add`}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 w-full sm:w-auto"
                    >
                        <PlusIcon className="w-5 h-5" />
                        {t("branchPackages.newPackage")}
                    </Link>
                }
            />

            {/* Packages Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[250px]">
                                    {t("branchPackages.colPackageDetails")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[300px]">
                                    {t("branchPackages.colIncludedServices")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    {t("branchPackages.colPrice")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    {t("branchPackages.colActions")}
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
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={`inline-flex items-center gap-0.5 text-[10px] uppercase font-bold ${pkg.isActive ? 'text-green-500' : 'text-red-500'}`}>
                                                        {pkg.isActive ? (
                                                            <><CheckCircle size={10} /> {t("branchPackages.active")}</>
                                                        ) : (
                                                            <><XCircle size={10} /> {t("branchPackages.inactive")}</>
                                                        )}
                                                    </span>
                                                </div>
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
                                        <span className="text-sm font-bold text-purple-500">{formatAmount(Number(pkg.price))}</span>
                                    </TableCell>
                                    <TableCell className="py-5 px-6 text-end">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/branch/${branchId}/packages/edit/${pkg.id}`}
                                                className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </Link>
                                            <button
                                                className={`p-2 rounded-lg transition-colors ${pkg.isActive
                                                    ? 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                                                    : 'text-green-500 hover:text-green-600 hover:bg-green-50'
                                                    }`}
                                                disabled={isSubmitting}
                                                onClick={() => handleToggleStatus(pkg)}
                                                title={pkg.isActive ? t("branchPackages.deactivate") : t("branchPackages.activate")}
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
