"use client";

import React, { useMemo } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useParams } from "next/navigation";
import { useBranch } from "@/hooks/useBranches";
import ComponentCard from "@/components/common/ComponentCard";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import { CalenderIcon, DollarLineIcon, GroupIcon, BoxIcon } from "@/icons";
import { useReports } from "@/hooks/api/useReportQueries";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const ICON_MAP: Record<string, any> = {
    DollarLineIcon,
    CalenderIcon,
    GroupIcon,
    BoxIcon
};

const COLOR_MAP: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600"
};

export default function Reports() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";

    const { data, isLoading } = useReports(branchId);
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();

    const getRawNumber = (v: any) => {
        if (typeof v === "number") return v;
        const n = Number(String(v).replace(/,/g, ""));
        return Number.isNaN(n) ? 0 : n;
    };

    const revenueOptions: ApexOptions = useMemo(() => ({
        colors: ["#235AFF"],
        chart: { type: "bar", height: 350, toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '40%' } },
        xaxis: { categories: data?.revenueTrend.categories || [] },
        grid: { strokeDashArray: 5 }
    }), [data]);

    const serviceOptions: ApexOptions = useMemo(() => ({
        colors: ["#235AFF", "#9CB9FF", "#C2D6FF", "#EBF2FF"],
        chart: { type: "donut", height: 350 },
        labels: data?.serviceDistribution.labels || [],
        legend: { position: "bottom" },
        stroke: { show: false }
    }), [data]);

    if (isLoading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-8 w-64 bg-gray-200 rounded dark:bg-gray-700"></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-white border border-gray-200 rounded-2xl dark:bg-white/5 dark:border-gray-800"></div>)}
                </div>
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-8 h-[400px] bg-white border border-gray-200 rounded-2xl dark:bg-white/5 dark:border-gray-800"></div>
                    <div className="col-span-12 lg:col-span-4 h-[400px] bg-white border border-gray-200 rounded-2xl dark:bg-white/5 dark:border-gray-800"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageBreadcrumb
                pageTitle={t("branchReports.title")}
                subtitle={t("branchReports.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
            />

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {data?.overview.map((stat, i) => {
                    const Icon = ICON_MAP[stat.icon];
                    return (
                        <div key={i} className="p-6 bg-white border border-gray-200 rounded-2xl dark:bg-white/[0.03] dark:border-gray-800">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${COLOR_MAP[stat.color]}`}>
                                    {Icon && <Icon className="w-6 h-6" />}
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">{stat.title}</p>
                                    <p className="text-xl font-bold text-gray-800 dark:text-white">
                                        {stat.icon === "DollarLineIcon"
                                            ? formatAmount(getRawNumber(stat.value))
                                            : stat.value}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-8">
                    <ComponentCard title={t("branchReports.revenueTrend")}>
                        <ReactApexChart options={revenueOptions} series={data?.revenueTrend.series} type="bar" height={350} />
                    </ComponentCard>
                </div>
                <div className="col-span-12 lg:col-span-4">
                    <ComponentCard title={t("branchReports.serviceDistribution")}>
                        <ReactApexChart options={serviceOptions} series={data?.serviceDistribution.series} type="donut" height={350} />
                    </ComponentCard>
                </div>
            </div>

            <ComponentCard title={t("branchReports.barberPerformance")}>
                <div className="space-y-4">
                    {data?.barberPerformance.map((barber, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl dark:bg-white/5">
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 flex items-center justify-center bg-brand-500 text-white text-xs font-bold rounded-full">{i + 1}</span>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{barber.name}</p>
                                    <p className="text-xs text-gray-500">{barber.bookings} {t("branchReports.bookingsThisMonth")}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-brand-500">{formatAmount(getRawNumber(barber.revenue))}</p>
                                <p className="text-xs text-gray-500">{t("branchReports.rating")}: {barber.rating}★</p>
                            </div>
                        </div>
                    ))}
                </div>
            </ComponentCard>
        </div>
    );
}
