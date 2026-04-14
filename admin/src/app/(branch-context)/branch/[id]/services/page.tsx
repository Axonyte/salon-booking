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
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

export default function ServiceList() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();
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
        return <div className="p-10 text-center text-red-500">{t("branchServices.loadError")}</div>;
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
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchServices.title")}
                subtitle={t("branchServices.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <Link
                        href={`/branch/${branchId}/services/add`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-700 transition-all w-full sm:w-auto shadow-lg shadow-purple-500/20"
                    >
                        <PlusIcon />
                        {t("branchServices.addNewService")}
                    </Link>
                }
            />

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[200px]">
                                    {t("branchServices.colServiceName")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[120px]">
                                    {t("branchServices.colDuration")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400 min-w-[100px]">
                                    {t("branchServices.colPrice")}
                                </TableCell>
                                <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400 min-w-[100px]">
                                    {t("branchServices.colActions")}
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
                                                <span className={`inline-flex items-center gap-0.5 text-[10px] uppercase font-bold ${service.isActive ? 'text-green-500' : 'text-red-500'}`}>
                                                    {service.isActive ? (
                                                        <><CheckCircle size={10} /> {t("branchServices.active")}</>
                                                    ) : (
                                                        <><XCircle size={10} /> {t("branchServices.inactive")}</>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-500 text-sm dark:text-gray-400">
                                        {service.duration}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-gray-800 font-medium text-sm dark:text-white">
                                        {formatAmount(Number(service.price))}
                                    </TableCell>
                                    <TableCell className="py-4 px-4 text-end">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/branch/${branchId}/services/edit/${service.id}`}
                                                className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </Link>
                                            <button
                                                className={`p-2 rounded-lg transition-colors ${service.isActive
                                                    ? 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                                                    : 'text-green-500 hover:text-green-600 hover:bg-green-50'
                                                    }`}
                                                disabled={isSubmitting}
                                                onClick={() => handleToggleStatus(service)}
                                                title={service.isActive ? t("branchServices.deactivate") : t("branchServices.activate")}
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
