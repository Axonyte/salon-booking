"use client";

import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { PlusIcon, TimeIcon, UserCircleIcon } from "@/icons";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import CardSkeleton from "@/components/ui/skeleton/CardSkeleton";
import BarberAvatar from "@/components/barbers/BarberAvatar";
import { useI18n } from "@/i18n/I18nProvider";

export default function BarberList() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { data: barbers, isLoading, isError } = useBarbers(branchId);
    const { t } = useI18n();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
                    {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">{t("branchBarbers.loadError")}</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchBarbers.title")}
                subtitle={t("branchBarbers.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <Link
                        href={`/branch/${branchId}/barbers/add`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors w-full sm:w-auto"
                    >
                        <PlusIcon />
                        {t("branchBarbers.addNewBarber")}
                    </Link>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
                {barbers?.map((barber: any) => (
                    <div key={barber.id} className="group relative rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] transition-all hover:shadow-theme-md">
                        <div className="flex flex-col items-center text-center">
                            <BarberAvatar
                                avatar={barber.avatar}
                                name={barber.name}
                                size="md"
                                status={barber.status}
                                className="mb-4"
                            />

                            <h3 className="text-lg font-bold text-gray-800 dark:text-white capitalize">{barber.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{barber.specialization}</p>

                            <div className="flex items-center gap-2 mb-4">
                                <Badge color={barber.status === "active" ? "success" : "light"}>
                                    {barber.status}
                                </Badge>
                            </div>

                            <div className="w-full grid grid-cols-2 gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="text-center">
                                    <span className="block text-xs text-gray-400 uppercase font-semibold">{t("branchBarbers.today")}</span>
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">0 {t("branchBarbers.bookings")}</span>
                                </div>
                                <div className="text-center border-l border-gray-100 dark:border-gray-800">
                                    <span className="block text-xs text-gray-400 uppercase font-semibold">{t("branchBarbers.joined")}</span>
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{new Date(barber.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="mt-5 w-full">
                                <Link
                                    href={`/branch/${branchId}/barbers/${barber.id}`}
                                    className="w-full flex justify-center items-center gap-2 rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                                >
                                    {t("branchBarbers.viewProfile")}
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
