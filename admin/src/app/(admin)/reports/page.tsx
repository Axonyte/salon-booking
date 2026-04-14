"use client";

import React, { useMemo, useState } from "react";
import {
    Calendar,
    Building2,
    Scissors,
    Download,
    TrendingUp,
    BarChart3,
    ArrowUpRight,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { reportService, GlobalReportData } from "@/services/report.service";

type BarberRow = GlobalReportData["barbers"][number];

type BranchReportGroup = {
    id: string;
    name: string;
    barbers: BarberRow[];
    totals: {
        completed: number;
        cancelled: number;
        repeated: number;
        new: number;
        revenue: number;
    };
};
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { downloadGlobalSalesReportCsv } from "@/utils/exportReportCsv";
import { useI18n } from "@/i18n/I18nProvider";

const REPORT_RANGE_DAYS = [7, 30, 90, 365] as const;

export default function BookingsAndSalesReport() {
    const { formatAmount } = useAmountDisplay();
    const { t } = useI18n();
    const [reportDays, setReportDays] = useState<number>(90);

    const { data, isLoading, error } = useQuery({
        queryKey: ["global-reports", reportDays],
        queryFn: () => reportService.getGlobalReports(reportDays),
        refetchInterval: 120000,
    });

    const groupedByBranch = useMemo((): BranchReportGroup[] => {
        if (!data) return [];

        const barbers = data.barbers ?? [];
        const branches = data.branches ?? [];

        const barbersByBranchId = new Map<string, BarberRow[]>();
        const barbersByBranchName = new Map<string, BarberRow[]>();

        const addToMap = (map: Map<string, BarberRow[]>, key: string | undefined, barber: BarberRow) => {
            if (!key) return;
            const list = map.get(key) ?? [];
            list.push(barber);
            map.set(key, list);
        };

        barbers.forEach((barber) => {
            addToMap(barbersByBranchId, barber.branchId, barber);
            addToMap(barbersByBranchName, barber.branch, barber);
        });

        const totalsFromBarbers = (list: BarberRow[]) =>
            list.reduce(
                (acc, barber) => ({
                    completed: acc.completed + (barber.completed ?? 0),
                    cancelled: acc.cancelled + (barber.cancelled ?? 0),
                    repeated: acc.repeated + (barber.repeated ?? 0),
                    new: acc.new + (barber.new ?? 0),
                    revenue: acc.revenue + (barber.revenue ?? 0),
                }),
                { completed: 0, cancelled: 0, repeated: 0, new: 0, revenue: 0 },
            );

        if (branches.length > 0) {
            return [...branches]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((br): BranchReportGroup => {
                    const byId = barbersByBranchId.get(br._id) ?? [];
                    const byName =
                        byId.length > 0 ? [] : (barbersByBranchName.get(br.name) ?? []);
                    const list = byId.length > 0 ? byId : byName;

                    if (list.length > 0) {
                        return {
                            id: br._id,
                            name: br.name,
                            barbers: list,
                            totals: totalsFromBarbers(list),
                        };
                    }

                    return {
                        id: br._id,
                        name: br.name,
                        barbers: [],
                        totals: {
                            completed: br.bookings ?? 0,
                            cancelled: 0,
                            repeated: 0,
                            new: 0,
                            revenue: br.revenue ?? 0,
                        },
                    };
                });
        }

        const fallback: Record<string, BranchReportGroup> = {};
        barbers.forEach((barber) => {
            const branchName = barber.branch || "Other";
            if (!fallback[branchName]) {
                fallback[branchName] = {
                    id: branchName,
                    name: branchName,
                    barbers: [],
                    totals: { completed: 0, cancelled: 0, repeated: 0, new: 0, revenue: 0 },
                };
            }
            fallback[branchName].barbers.push(barber);
        });
        Object.values(fallback).forEach((g) => {
            g.totals = totalsFromBarbers(g.barbers);
        });
        return Object.values(fallback).sort((a, b) => a.name.localeCompare(b.name));
    }, [data]);

    const grandTotals = useMemo(() => {
        return groupedByBranch.reduce((acc, group) => ({
            completed: acc.completed + group.totals.completed,
            cancelled: acc.cancelled + group.totals.cancelled,
            repeated: acc.repeated + group.totals.repeated,
            new: acc.new + group.totals.new,
            revenue: acc.revenue + group.totals.revenue,
        }), { completed: 0, cancelled: 0, repeated: 0, new: 0, revenue: 0 });
    }, [groupedByBranch]);

    const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);

    if (isLoading) {
        return (
            <div className="space-y-8 max-w-[1600px] mx-auto pb-20">
                <PageBreadcrumb pageTitle={t("reports.globalTitle")} />
                <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
                    <p className="text-gray-500 animate-pulse font-bold tracking-wider">{t("reports.preparingData")}</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="p-8 text-center bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-3xl border border-rose-100 max-w-2xl mx-auto mt-20">
                <BarChart3 className="mx-auto mb-4 opacity-50" size={48} />
                <h3 className="text-xl font-bold mb-2">{t("reports.aggregationFailed")}</h3>
                <p className="opacity-80">{t("reports.aggregationFailedMessage")}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-20">
            <PageBreadcrumb 
                pageTitle={t("reports.globalTitle")} 
                subtitle={
                    <p className="text-sm text-gray-400 font-semibold tracking-wide uppercase not-italic">
                        {t("reports.globalSubtitle")}
                    </p>
                }
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 rounded-2xl bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 px-4 py-2.5 text-sm font-bold text-gray-600 dark:text-gray-300 shadow-sm cursor-pointer">
                            <Calendar size={18} className="text-brand-500 shrink-0" />
                            <span className="sr-only">{t("common.reportPeriod")}</span>
                            <select
                                value={reportDays}
                                onChange={(e) => setReportDays(Number(e.target.value))}
                                className="bg-transparent font-bold text-gray-700 dark:text-gray-200 cursor-pointer outline-none min-w-[9rem]"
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
                            onClick={() =>
                                downloadGlobalSalesReportCsv(groupedByBranch, grandTotals, reportDays)
                            }
                            className="flex items-center gap-2 rounded-2xl bg-gray-900 dark:bg-white px-6 py-2.5 text-sm font-black text-white dark:text-gray-900 hover:scale-[1.02] transition-all active:scale-95 shadow-xl"
                        >
                            <Download size={18} />
                            {t("common.exportCsv")}
                        </button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-brand-500/5 border border-brand-500/10 rounded-3xl p-8">
                    <TrendingUp className="text-brand-500 mb-4" size={32} />
                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">{t("reports.completionRate")}</h4>
                    <p className="text-4xl font-black text-gray-900 dark:text-white">
                        {grandTotals.completed > 0 
                            ? ((grandTotals.completed / (grandTotals.completed + grandTotals.cancelled)) * 100).toFixed(1)
                            : 0}%
                    </p>
                </div>
                <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-3xl p-8">
                    <Users className="text-indigo-500 mb-4" size={32} />
                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">{t("reports.customerRetention")}</h4>
                    <p className="text-4xl font-black text-gray-900 dark:text-white">
                        {grandTotals.completed > 0 
                            ? ((grandTotals.repeated / grandTotals.completed) * 100).toFixed(1)
                            : 0}%
                    </p>
                </div>
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-8">
                    <TrendingUp className="text-emerald-500 mb-4" size={32} />
                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">{t("reports.newGrowth")}</h4>
                    <p className="text-4xl font-black text-gray-900 dark:text-white">
                        {grandTotals.completed > 0 
                            ? ((grandTotals.new / grandTotals.completed) * 100).toFixed(1)
                            : 0}%
                    </p>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-950/50 border border-gray-100 dark:border-gray-900 rounded-[2rem] overflow-hidden shadow-2xl shadow-gray-200/50 dark:shadow-none">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left min-w-[1000px]">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-white/[0.02]">
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800">{t("reports.branch")}</th>
                                <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800">{t("reports.barberName")}</th>
                                <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800 text-center">{t("reports.completed")}</th>
                                <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800 text-center">{t("reports.cancelled")}</th>
                                <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800 text-center">{t("reports.repeated")}</th>
                                <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800 text-center">{t("reports.new")}</th>
                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 dark:border-gray-800 text-right">{t("reports.salesAmount")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-900/50">
                            {groupedByBranch.map((group) => {
                                const branchRowSpan =
                                    group.barbers.length === 0 ? 2 : group.barbers.length + 1;
                                return (
                                <React.Fragment key={group.id}>
                                    {group.barbers.length === 0 ? (
                                        <tr className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors">
                                            <td
                                                className="px-8 py-5 border-r border-gray-50 dark:border-gray-900 align-top"
                                                rowSpan={branchRowSpan}
                                            >
                                                <div className="sticky top-8">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Building2 size={16} className="text-brand-500" />
                                                        <span className="font-black text-gray-900 dark:text-white text-lg">
                                                            {group.name}
                                                        </span>
                                                    </div>
                                                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-6">
                                                        {t("reports.noBarbers")}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-400 dark:text-gray-500">
                                                        <Scissors size={16} strokeWidth={2} />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                        {t("reports.noBarbers")}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center font-bold text-gray-600 dark:text-gray-400">
                                                {formatNumber(0)}
                                            </td>
                                            <td className="px-6 py-5 text-center font-bold text-rose-500/80">
                                                {formatNumber(0)}
                                            </td>
                                            <td className="px-6 py-5 text-center font-bold text-indigo-500/80">
                                                {formatNumber(0)}
                                            </td>
                                            <td className="px-6 py-5 text-center font-bold text-emerald-500/80">
                                                {formatNumber(0)}
                                            </td>
                                            <td className="px-8 py-5 text-right font-bold text-gray-500 dark:text-gray-400">
                                                {formatAmount(0)}
                                            </td>
                                        </tr>
                                    ) : (
                                        group.barbers.map((barber, index) => (
                                            <tr key={barber._id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors group">
                                                {index === 0 ? (
                                                    <td
                                                        className="px-8 py-5 border-r border-gray-50 dark:border-gray-900 align-top"
                                                        rowSpan={branchRowSpan}
                                                    >
                                                        <div className="sticky top-8">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <Building2 size={16} className="text-brand-500" />
                                                                <span className="font-black text-gray-900 dark:text-white text-lg">
                                                                    {group.name}
                                                                </span>
                                                            </div>
                                                            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-6">
                                                                {group.barbers.length}{" "}
                                                                {group.barbers.length === 1 ? t("reports.barberSingular") : t("reports.barberPlural")}
                                                            </div>
                                                        </div>
                                                    </td>
                                                ) : null}
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-brand-500/10 flex items-center justify-center text-brand-600 font-black text-xs">
                                                            {barber.name.charAt(0)}
                                                        </div>
                                                        <span className="font-bold text-gray-700 dark:text-gray-300 group-hover:text-brand-500 transition-colors">
                                                            {barber.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5 text-center font-bold text-gray-600 dark:text-gray-400">
                                                    {formatNumber(barber.completed || 0)}
                                                </td>
                                                <td className="px-6 py-5 text-center font-bold text-rose-500/80">
                                                    {formatNumber(barber.cancelled || 0)}
                                                </td>
                                                <td className="px-6 py-5 text-center font-bold text-indigo-500/80">
                                                    {formatNumber(barber.repeated || 0)}
                                                </td>
                                                <td className="px-6 py-5 text-center font-bold text-emerald-500/80">
                                                    {formatNumber(barber.new || 0)}
                                                </td>
                                                <td className="px-8 py-5 text-right font-black text-gray-900 dark:text-white">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {formatAmount(barber.revenue)}
                                                        <ArrowUpRight size={14} className="text-emerald-500 opacity-50" />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    {/* Branch Total Row */}
                                    <tr className="bg-brand-50/30 dark:bg-brand-500/5">
                                        <td className="px-6 py-5 font-black text-brand-600 uppercase text-[11px] tracking-wider pl-6">
                                            {t("reports.totalGroup", { name: group.name })}
                                        </td>
                                        <td className="px-6 py-5 text-center font-black text-gray-900 dark:text-white">
                                            {formatNumber(group.totals.completed)}
                                        </td>
                                        <td className="px-6 py-5 text-center font-black text-rose-600">
                                            {formatNumber(group.totals.cancelled)}
                                        </td>
                                        <td className="px-6 py-5 text-center font-black text-indigo-600">
                                            {formatNumber(group.totals.repeated)}
                                        </td>
                                        <td className="px-6 py-5 text-center font-black text-emerald-600">
                                            {formatNumber(group.totals.new)}
                                        </td>
                                        <td className="px-8 py-5 text-right font-black text-brand-600 text-lg">
                                            {formatAmount(group.totals.revenue)}
                                        </td>
                                    </tr>
                                </React.Fragment>
                            );
                            })}
                        </tbody>
                        {/* Grand Total Footer */}
                        <tfoot>
                            <tr className="bg-gray-900 dark:bg-white text-white dark:text-gray-900">
                                <td className="px-8 py-8 font-black uppercase text-xs tracking-[0.3em]">{t("reports.allBranches")}</td>
                                <td className="px-6 py-8 font-black uppercase text-xs tracking-wider">{t("reports.totalCombined")}</td>
                                <td className="px-6 py-8 text-center font-black text-lg">
                                    {formatNumber(grandTotals.completed)}
                                </td>
                                <td className="px-6 py-8 text-center font-black text-lg opacity-70">
                                    {formatNumber(grandTotals.cancelled)}
                                </td>
                                <td className="px-6 py-8 text-center font-black text-lg opacity-80">
                                    {formatNumber(grandTotals.repeated)}
                                </td>
                                <td className="px-6 py-8 text-center font-black text-lg opacity-80">
                                    {formatNumber(grandTotals.new)}
                                </td>
                                <td className="px-8 py-8 text-right font-black text-2xl">
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] opacity-40 mb-1 tracking-widest">{t("reports.grossRevenue")}</span>
                                        {formatAmount(grandTotals.revenue)}
                                    </div>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
            
        </div>
    );
}

function Users({ className, size }: { className?: string, size?: number }) {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width={size || 24} 
            height={size || 24} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={className}
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}
