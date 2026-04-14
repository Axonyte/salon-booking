"use client";

import React, { useMemo, useState } from "react";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import {
    Users,
    Calendar,
    TrendingUp,
    Scissors,
    ArrowUpRight,
    ArrowLeft,
    Download,
    BarChart3
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { reportService, BranchReportData } from "@/services/report.service";
import { downloadBranchReportCsv } from "@/utils/exportReportCsv";
import { useI18n } from "@/i18n/I18nProvider";

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const REPORT_RANGE_DAYS = [7, 30, 90, 365] as const;

export default function BranchReportsPage() {
    const params = useParams();
    const router = useRouter();
    const branchId = params.id as string;
    const { formatAmount, revenueLabel, isCurrency } = useAmountDisplay();
    const { t } = useI18n();
    const [reportDays, setReportDays] = useState<number>(90);

    const { data, isLoading, error } = useQuery({
        queryKey: ["branch-reports", branchId, reportDays],
        queryFn: () => reportService.getBranchReports(branchId, reportDays),
        refetchInterval: 60000,
        enabled: !!branchId
    });

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US').format(num);
    };

    if (isLoading) {
        return (
            <div className="space-y-8 max-w-[1600px] mx-auto pb-20">
                <PageBreadcrumb
                pageTitle={t("reports.branchAnalytics")}
                items={[{ label: t("common.reports"), href: "/reports" }]}
            />
                <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
                    <p className="text-gray-500 animate-pulse font-medium">{t("reports.loadingBranchAnalytics")}</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="space-y-8 max-w-[1600px] mx-auto pb-20">
                <PageBreadcrumb
                pageTitle={t("reports.branchAnalytics")}
                items={[{ label: t("common.reports"), href: "/reports" }]}
            />
                <div className="p-8 text-center bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-2xl border border-rose-100 dark:border-rose-500/20 max-w-2xl mx-auto">
                    <h3 className="text-xl font-bold mb-2">{t("reports.failedBranchReports")}</h3>
                    <p className="text-sm opacity-80">{t("reports.failedBranchReportsSubtitle")}</p>
                    <button
                        onClick={() => router.back()}
                        aria-label={t("common.goBack")}
                        className="mt-4 inline-flex items-center text-sm font-bold text-rose-700 hover:underline"
                    >
                        <ArrowLeft size={16} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-20">
            <PageBreadcrumb
                pageTitle={t("reports.analyticsTitle", { name: data.branch.name })}
                subtitle={t("reports.branchSpecificSubtitle")}
                items={[{ label: t("common.reports"), href: "/reports" }]}
            />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <button 
                    type="button"
                    onClick={() => router.back()}
                    aria-label={t("common.goBack")}
                    className="inline-flex items-center justify-center self-start p-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors shadow-sm"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex flex-wrap items-center gap-3 md:ml-auto">
                    <label className="flex items-center gap-2 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm cursor-pointer">
                        <Calendar size={16} className="text-brand-500 shrink-0" />
                        <span className="sr-only">{t("common.reportPeriod")}</span>
                        <select
                            value={reportDays}
                            onChange={(e) => setReportDays(Number(e.target.value))}
                            className="bg-transparent font-bold cursor-pointer outline-none min-w-[9rem]"
                            aria-label={t("common.reportTimeRange")}
                        >
                            {REPORT_RANGE_DAYS.map((d) => (
                                <option key={d} value={d}>
                                    {t("common.lastDays", { d })}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button
                        type="button"
                        onClick={() => downloadBranchReportCsv(data, reportDays)}
                        className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/25 active:scale-95"
                    >
                        <Download size={18} />
                        {t("common.exportCsv")}
                    </button>
                </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatsWidget
                    title={t("reports.branchRevenue")}
                    value={formatAmount(data.summary.totalRevenue)}
                    icon={<TrendingUp className="text-emerald-500" />}
                    color="emerald"
                />
                <StatsWidget
                    title={t("reports.totalBookings")}
                    value={formatNumber(data.summary.totalBookings)}
                    icon={<Calendar className="text-blue-500" />}
                    color="blue"
                />
                <StatsWidget
                    title={t("reports.uniqueCustomers")}
                    value={formatNumber(data.summary.totalCustomers)}
                    icon={<Users className="text-indigo-500" />}
                    color="indigo"
                />
                <StatsWidget
                    title={t("reports.activeBarbers")}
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
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t("reports.growthTrends")}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {t("reports.dailyPerformanceLastDays", { d: reportDays })}
                            </p>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <TrendChart trends={data.trends} />
                    </div>
                </div>

                {/* Service Popularity */}
                <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 shadow-sm">
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t("reports.serviceDistribution")}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t("reports.popularServicesBranch")}</p>
                    </div>
                    <div className="h-[350px] w-full flex items-center justify-center">
                        <ServiceDonutChart services={data.services} />
                    </div>
                </div>
            </div>

            {/* Barber Performance Leaderboard */}
            <div className="bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm">
                <div className="p-8 border-b border-gray-50 dark:border-gray-800/50 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t("reports.barberPerformanceRanking")}</h3>
                    <Scissors className="text-gray-400" size={20} />
                </div>
                <div className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50/50 dark:bg-white/[0.02]">
                                <tr>
                                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t("reports.barberName")}</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">{t("reports.totalBookings")}</th>
                                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                                        {isCurrency ? `${t("reports.revenue")} (${revenueLabel})` : t("reports.revenue")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                {data.barbers.map((barber, index) => (
                                    <tr key={barber._id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center text-xs font-bold">
                                                    {index + 1}
                                                </div>
                                                <div className="font-bold text-gray-900 dark:text-white">
                                                    {barber.name}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center font-medium text-gray-600 dark:text-gray-300">
                                            {barber.bookings}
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
                                        <td colSpan={3} className="px-8 py-10 text-center text-gray-500 italic">{t("reports.noBarberDataBranch")}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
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

function TrendChart({ trends }: { trends: BranchReportData['trends'] }) {
    const { formatAmount, revenueLabel } = useAmountDisplay();
    const { t } = useI18n();
    const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');

    const options: ApexCharts.ApexOptions = useMemo(() => ({
        chart: {
            id: 'branch-growth-trends',
            toolbar: { show: false },
            zoom: { enabled: false },
            fontFamily: 'inherit',
            background: 'transparent'
        },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        colors: ['#F97316', '#818CF8'],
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
                title: { text: revenueLabel || t("reports.revenue"), style: { color: '#F97316', fontWeight: 700 } },
                labels: { style: { colors: '#94A3B8' } }
            },
            {
                opposite: true,
                title: { text: t("dashboard.bookings"), style: { color: '#818CF8', fontWeight: 700 } },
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
    }), [trends, formatAmount, revenueLabel, isDark, t]);

    const series = useMemo(() => [
        { name: t("reports.revenue"), data: trends.revenue },
        { name: t("dashboard.bookings"), data: trends.bookings }
    ], [trends.revenue, trends.bookings, t]);

    return <Chart options={options} series={series} type="area" height="100%" />;
}

function ServiceDonutChart({ services }: { services: BranchReportData['services'] }) {
    const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');
    const { t } = useI18n();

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
                        total: { show: true, label: t("dashboard.totalVolume"), color: '#94A3B8' }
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
