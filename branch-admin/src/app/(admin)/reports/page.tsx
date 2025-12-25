"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import { CalenderIcon, DollarLineIcon, GroupIcon, BoxIcon } from "@/icons";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function Reports() {
    // Revenue Trend
    const revenueOptions: ApexOptions = {
        colors: ["#235AFF"],
        chart: { type: "bar", height: 350, toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '40%' } },
        xaxis: { categories: ["May 14", "May 15", "May 16", "May 17", "May 18", "May 19", "May 20"] },
        grid: { strokeDashArray: 5 }
    };
    const revenueSeries = [{ name: "Revenue", data: [450, 620, 580, 710, 850, 1100, 950] }];

    // Service Distribution
    const serviceOptions: ApexOptions = {
        colors: ["#235AFF", "#9CB9FF", "#C2D6FF", "#EBF2FF"],
        chart: { type: "donut", height: 350 },
        labels: ["Haircuts", "Beard Trim", "Shaving", "Others"],
        legend: { position: "bottom" },
        stroke: { show: false }
    };
    const serviceSeries = [45, 25, 15, 15];

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Reports & Analytics" />

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="p-6 bg-white border border-gray-200 rounded-2xl dark:bg-white/[0.03] dark:border-gray-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><DollarLineIcon className="w-6 h-6" /></div>
                        <div>
                            <p className="text-sm text-gray-500">Total Revenue</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">$12,450</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-white border border-gray-200 rounded-2xl dark:bg-white/[0.03] dark:border-gray-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl"><CalenderIcon className="w-6 h-6" /></div>
                        <div>
                            <p className="text-sm text-gray-500">Total Bookings</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">482</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-white border border-gray-200 rounded-2xl dark:bg-white/[0.03] dark:border-gray-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-orange-50 text-orange-600 rounded-xl"><GroupIcon className="w-6 h-6" /></div>
                        <div>
                            <p className="text-sm text-gray-500">Avg. Rating</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">4.8</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-white border border-gray-200 rounded-2xl dark:bg-white/[0.03] dark:border-gray-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><BoxIcon className="w-6 h-6" /></div>
                        <div>
                            <p className="text-sm text-gray-500">Cancel Rate</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">2.4%</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-8">
                    <ComponentCard title="Revenue Trend (Last 7 Days)">
                        <ReactApexChart options={revenueOptions} series={revenueSeries} type="bar" height={350} />
                    </ComponentCard>
                </div>
                <div className="col-span-12 lg:col-span-4">
                    <ComponentCard title="Service Distribution">
                        <ReactApexChart options={serviceOptions} series={serviceSeries} type="donut" height={350} />
                    </ComponentCard>
                </div>
            </div>

            <ComponentCard title="Barber Performance Ranking">
                <div className="space-y-4">
                    {[
                        { name: "Fadi Al-Amin", bookings: 142, revenue: "$4,250", rating: 4.9 },
                        { name: "Omar Sharif", bookings: 128, revenue: "$3,840", rating: 4.7 },
                        { name: "Said Hassan", bookings: 94, revenue: "$2,820", rating: 4.8 },
                        { name: "Ali Raza", bookings: 86, revenue: "$2,580", rating: 4.6 },
                    ].map((barber, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl dark:bg-white/5">
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 flex items-center justify-center bg-brand-500 text-white text-xs font-bold rounded-full">{i + 1}</span>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{barber.name}</p>
                                    <p className="text-xs text-gray-500">{barber.bookings} Bookings this month</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-brand-500">{barber.revenue}</p>
                                <p className="text-xs text-gray-500">Rating: {barber.rating}★</p>
                            </div>
                        </div>
                    ))}
                </div>
            </ComponentCard>
        </div>
    );
}
