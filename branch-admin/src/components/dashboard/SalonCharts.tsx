"use client";

import React, { useMemo } from "react";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { useDashboardCharts } from "@/hooks/api/useDashboardQueries";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export const SalonCharts = () => {
    const { data: charts, isLoading } = useDashboardCharts();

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
            categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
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

    const trendSeries = [{ name: "Bookings", data: charts?.bookingTrends || [] }];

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
            categories: charts?.barberLabels || [],
        },
        noData: {
            text: "No barber activity today",
            align: "center" as "center",
            verticalAlign: "middle" as "middle",
            style: {
                color: "#9CA3AF",
                fontSize: "14px"
            }
        }
    };

    const barberSeries = [{ name: "Bookings Today", data: charts?.barberActivity || [] }];

    return (
        <div className="grid grid-cols-12 gap-4 md:gap-6">
            {/* Bookings Trend */}
            <div className="col-span-12 xl:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">Bookings Trend (Weekly)</h3>
                <ReactApexChart options={trendOptions} series={trendSeries} type="area" height={310} />
            </div>

            {/* Barber Stats */}
            <div className="col-span-12 xl:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">Barber Activity Today</h3>
                <ReactApexChart options={barberOptions} series={barberSeries} type="bar" height={310} />
            </div>
        </div>
    );
};
