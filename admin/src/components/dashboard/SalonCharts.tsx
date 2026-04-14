"use client";

import React, { useMemo } from "react";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { useDashboardCharts } from "@/hooks/api/useDashboardQueries";
import { useI18n } from "@/i18n/I18nProvider";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export const SalonCharts = ({ branchId }: { branchId: string }) => {
    const { data: charts, isLoading } = useDashboardCharts(branchId);
    const { t } = useI18n();

    if (isLoading) {
        return (
            <div className="grid grid-cols-12 gap-4 md:gap-6">
                <div className="col-span-12 xl:col-span-7 h-[380px] animate-pulse bg-gray-50 rounded-2xl dark:bg-white/5"></div>
                <div className="col-span-12 xl:col-span-5 h-[380px] animate-pulse bg-gray-50 rounded-2xl dark:bg-white/5"></div>
            </div>
        );
    }

    // Bookings Trend (Weekly)
    const trendOptions: ApexOptions = {
        legend: { show: false },
        colors: ["#235AFF"],
        chart: {
            fontFamily: "Outfit, sans-serif",
            height: 310,
            type: "area",
            toolbar: { show: false },
        },
        stroke: { curve: "smooth", width: 3 },
        fill: {
            type: "gradient",
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [20, 100, 100, 100],
            },
        },
        xaxis: {
            categories: [
                t("dashboard.days.mon"),
                t("dashboard.days.tue"),
                t("dashboard.days.wed"),
                t("dashboard.days.thu"),
                t("dashboard.days.fri"),
                t("dashboard.days.sat"),
                t("dashboard.days.sun"),
            ],
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: {
            labels: { style: { colors: ["#6B7280"] } },
        },
        grid: {
            borderColor: "#F3F4F6",
            strokeDashArray: 5,
        }
    };

    const trendSeries = [{ name: t("dashboard.bookings"), data: charts?.bookingTrends || [] }];

    // Barber Distribution (Bar Chart)
    const barberOptions: ApexOptions = {
        chart: { type: "bar", height: 310, toolbar: { show: false } },
        colors: ["#235AFF"],
        plotOptions: {
            bar: {
                borderRadius: 4,
                horizontal: true,
            },
        },
        dataLabels: { enabled: false },
        xaxis: {
            categories: ["Fadi", "Omar", "Said", "Ali", "Ziad", "Habib"], // Should ideally come from labels in chart data
        },
    };

    const barberSeries = [{ name: t("dashboard.bookingsToday"), data: charts?.barberActivity || [] }];

    return (
        <div className="grid grid-cols-12 gap-4 md:gap-6">
            {/* Bookings Trend */}
            <div className="col-span-12 xl:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">{t("dashboard.bookingsTrendWeekly")}</h3>
                <ReactApexChart options={trendOptions} series={trendSeries} type="area" height={310} />
            </div>

            {/* Barber Stats */}
            <div className="col-span-12 xl:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">{t("dashboard.barberActivityToday")}</h3>
                <ReactApexChart options={barberOptions} series={barberSeries} type="bar" height={310} />
            </div>
        </div>
    );
};
