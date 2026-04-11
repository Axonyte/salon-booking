"use client";

import React, { useMemo } from "react";
import {
    Users,
    Calendar,
    TrendingUp,
    Building2,
    Scissors,
    ArrowUpRight,
    BarChart3,
    PieChart,
    LayoutDashboard,
    Download
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { reportService, GlobalReportData } from "@/services/report.service";
import { useRouter } from "next/navigation";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function GlobalReportsPage() {
    const router = useRouter();
    const { formatAmount, revenueLabel, isCurrency } = useAmountDisplay();
    const { data, isLoading, error } = useQuery({
        queryKey: ["global-reports"],
        queryFn: reportService.getGlobalReports,
        refetchInterval: 60000, // Refresh every minute
    });

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US').format(num);
    };

    if (isLoading) {
        return (
            <div className="space-y-8 max-w-[1600px] mx-auto pb-20 px-4 sm:px-6 lg:px-8">
                <PageBreadcrumb pageTitle="System Performance" />
                <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
                    <p className="text-gray-500 animate-pulse font-medium">Analyzing system data...</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="space-y-8 max-w-[1600px] mx-auto pb-20 px-4 sm:px-6 lg:px-8">
                <PageBreadcrumb pageTitle="System Performance" />
                <div className="p-8 text-center bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-2xl border border-rose-100 dark:border-rose-500/20 max-w-2xl mx-auto">
                    <LayoutDashboard className="mx-auto mb-4 opacity-50" size={48} />
                    <h3 className="text-xl font-bold mb-2">Failed to load reports</h3>
                    <p className="text-sm opacity-80">There was an error connecting to the analytics engine. Please try again later.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-20 px-4 sm:px-6 lg:px-8">
            <div>
                <PageBreadcrumb pageTitle="System Performance" />
                <p className="text-sm text-gray-500 dark:text-gray-400 -mt-4 font-medium">
                    Comprehensive business analytics and growth insights
                </p>
            </div>
            <div className="flex flex-col md:flex-row md:items-center justify-end gap-6">
                <div className="flex items-center gap-3">
                    <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 shadow-sm flex items-center gap-2">
                        <Calendar size={16} />
                        Last 30 Days
                    </div>
                    <button className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/25 active:scale-95">
                        <Download size={18} />
                        Export
                    </button>
                </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                <StatsWidget
                    title={isCurrency ? "Total Revenue" : "Total Units"}
                    value={formatAmount(data.summary.totalRevenue)}
                    icon={<TrendingUp className="text-emerald-500" />}
                    color="emerald"
                />
                <StatsWidget
                    title="Total Bookings"
                    value={formatNumber(data.summary.totalBookings)}
                    icon={<Calendar className="text-blue-500" />}
                    color="blue"
                />
                <StatsWidget
                    title="Active Customers"
                    value={formatNumber(data.summary.totalCustomers)}
                    icon={<Users className="text-indigo-500" />}
                    color="indigo"
                />
                <StatsWidget
                    title="Total Branches"
                    value={formatNumber(data.summary.totalBranches)}
                    icon={<Building2 className="text-orange-500" />}
                    color="orange"
                />
                <StatsWidget
                    title="Total Barbers"
                    value={formatNumber(data.summary.totalBarbers)}
                    icon={<Scissors className="text-rose-500" />}
                    color="rose"
                />
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Revenue & Booking Trends */}
                <div className="xl:col-span-2 bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Growth Trends</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Daily revenue and booking volume</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <span className="w-3 h-3 rounded-full bg-brand-500"></span> Revenue
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <span className="w-3 h-3 rounded-full bg-indigo-400"></span> Bookings
                            </div>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <TrendChart trends={data.trends} />
                    </div>
                </div>

                {/* Service Popularity */}
                <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 shadow-sm">
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Popular Services</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Service distribution analytics</p>
                    </div>
                    <div className="h-[350px] w-full flex items-center justify-center">
                        <ServiceDonutChart services={data.services} />
                    </div>
                </div>
            </div>

            {/* Bottom Performance Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Branch Leaderboard */}
                <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm">
                    <div className="p-8 border-b border-gray-50 dark:border-gray-800/50 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Branch Performance</h3>
                        <BarChart3 className="text-gray-400" size={20} />
                    </div>
                    <div className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50/50 dark:bg-white/[0.02]">
                                    <tr>
                                        <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Branch Name</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Bookings</th>
                                        <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                                            {isCurrency ? `Revenue (${revenueLabel})` : "Revenue (Units)"}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                    {data.branches.slice(0, 5).map((branch) => (
                                        <tr
                                            key={branch._id}
                                            className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors group cursor-pointer"
                                            onClick={() => router.push(`/reports/branch/${branch._id}`)}
                                        >
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-gray-900 dark:text-white group-hover:text-brand-500 transition-colors">
                                                    {branch.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right font-medium text-gray-600 dark:text-gray-300">
                                                {branch.bookings}
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <span className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                                                    {formatAmount(branch.revenue)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {data.branches.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="px-8 py-10 text-center text-gray-500 italic">No branch data available for this period</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Barber Performance */}
                <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm">
                    <div className="p-8 border-b border-gray-50 dark:border-gray-800/50 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Top Performing Barbers</h3>
                        <Scissors className="text-gray-400" size={20} />
                    </div>
                    <div className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50/50 dark:bg-white/[0.02]">
                                    <tr>
                                        <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Barber</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</th>
                                        <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                                            {isCurrency ? `Revenue (${revenueLabel})` : "Units generated"}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                    {data.barbers.slice(0, 5).map((barber) => (
                                        <tr key={barber._id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-gray-900 dark:text-white">{barber.name}</div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">{barber.branch || 'Global'}</div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <span className="font-bold text-gray-900 dark:text-white">{formatAmount(barber.revenue)}</span>
                                                    <ArrowUpRight size={14} className="text-emerald-500" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {data.barbers.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="px-8 py-10 text-center text-gray-500 italic">No barber data available for this period</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatsWidget({ title, value, icon, color }: any) {
    const colorMap: Record<string, string> = {
        emerald: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600",
        blue: "bg-blue-50 dark:bg-blue-500/10 text-blue-600",
        indigo: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600",
        orange: "bg-orange-50 dark:bg-orange-500/10 text-orange-600",
        rose: "bg-rose-50 dark:bg-rose-500/10 text-rose-600",
    };
    const colorClasses = colorMap[color] || "bg-gray-50 text-gray-600";

    return (
        <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group">
            <div className={`w-12 h-12 rounded-xl ${colorClasses} flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-300`}>
                {icon}
            </div>
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{title}</p>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">{value}</h3>
        </div>
    );
}

function TrendChart({ trends }: { trends: GlobalReportData['trends'] }) {
    const { formatAmount, revenueLabel } = useAmountDisplay();
    const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');

    const options: ApexCharts.ApexOptions = useMemo(() => ({
        chart: {
            id: 'growth-trends',
            toolbar: { show: false },
            zoom: { enabled: false },
            fontFamily: 'inherit',
            background: 'transparent'
        },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        colors: ['#F97316', '#818CF8'], // Brand Orange and Indigo
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [20, 100]
            }
        },
        xaxis: {
            categories: trends.dates,
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
                style: { colors: '#94A3B8', fontWeight: 600, fontSize: '11px' },
                rotate: 0,
                hideOverlappingLabels: true
            }
        },
        yaxis: [
            {
                title: { text: revenueLabel, style: { color: '#F97316', fontWeight: 700 } },
                labels: { style: { colors: '#94A3B8' } }
            },
            {
                opposite: true,
                title: { text: 'Bookings', style: { color: '#818CF8', fontWeight: 700 } },
                labels: { style: { colors: '#94A3B8' } }
            }
        ],
        grid: {
            borderColor: '#F1F5F9',
            strokeDashArray: 4,
            padding: { left: 20, right: 20 }
        },
        tooltip: {
            theme: isDark ? 'dark' : 'light',
            shared: true,
            intersect: false,
            y: {
                formatter: (val, opts) => {
                    const idx = opts?.seriesIndex ?? 0;
                    if (idx === 0) return formatAmount(Number(val));
                    return String(val);
                }
            }
        },
        legend: { show: false }
    }), [trends, formatAmount, revenueLabel, isDark]);

    const series = useMemo(() => [
        { name: 'Revenue', data: trends.revenue },
        { name: 'Bookings', data: trends.bookings }
    ], [trends.revenue, trends.bookings]);

    return <Chart options={options} series={series} type="area" height="100%" />;
}

function ServiceDonutChart({ services }: { services: GlobalReportData['services'] }) {
    const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');

    const options: ApexCharts.ApexOptions = {
        chart: { type: 'donut', background: 'transparent' },
        labels: services.map(s => s.name),
        colors: ['#F97316', '#818CF8', '#10B981', '#3B82F6', '#EC4899', '#F59E0B'],
        stroke: { show: false },
        dataLabels: { enabled: false },
        plotOptions: {
            pie: {
                donut: {
                    size: '75%',
                    labels: {
                        show: true,
                        name: { show: true, fontSize: '14px', fontWeight: 700, color: '#94A3B8' },
                        value: { show: true, fontSize: '24px', fontWeight: 800, color: isDark ? '#FFF' : '#111' },
                        total: { show: true, label: 'Total Volume', color: '#94A3B8' }
                    }
                }
            }
        },
        legend: {
            position: 'bottom',
            fontSize: '13px',
            fontWeight: 700,
            itemMargin: { horizontal: 10, vertical: 5 },
            labels: { colors: isDark ? '#FFF' : '#444' }
        },
        tooltip: { theme: isDark ? 'dark' : 'light' }
    };

    const series = services.map(s => s.count);

    return <Chart options={options} series={series} type="donut" height="100%" />;
}
