"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useWorkingHours, useUpdateWorkingHours } from "@/hooks/api/useBranchQueries";
import { useBranch } from "@/hooks/useBranches";
import TimePicker from "@/components/common/TimePicker";
import { toast } from "react-hot-toast";
import { useI18n } from "@/i18n/I18nProvider";

export default function BranchHours() {
    const pathname = usePathname();
    const params = useParams();
    const branchId = params?.id as string;

    const { data: initialHours, isLoading } = useWorkingHours(branchId);
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { mutate: updateHours, isPending } = useUpdateWorkingHours();
    const { t } = useI18n();

    const [hours, setHours] = useState<any[]>([]);

    const dayOrder: Record<string, number> = {
        "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3,
        "Thursday": 4, "Friday": 5, "Saturday": 6
    };

    useEffect(() => {
        if (initialHours) {
            const parsedHours = JSON.parse(JSON.stringify(initialHours));
            parsedHours.sort((a: any, b: any) => dayOrder[a.day] - dayOrder[b.day]);
            setHours(parsedHours);
        }
    }, [initialHours]);

    const timeToMinutes = (timeStr: string) => {
        const match = timeStr.match(/^(\d{2}):(\d{2})\s(AM|PM)$/);
        if (!match) return 0;
        let [_, hh, mm, period] = match;
        let hoursNum = parseInt(hh);
        const minutes = parseInt(mm);
        if (period === "PM" && hoursNum !== 12) hoursNum += 12;
        if (period === "AM" && hoursNum === 12) hoursNum = 0;
        return hoursNum * 60 + minutes;
    };

    const handleToggleDay = (index: number) => {
        const newHours = [...hours];
        newHours[index].closed = !newHours[index].closed;
        setHours(newHours);
    };

    const handleTimeChange = (index: number, field: 'open' | 'close', value: string) => {
        const newHours = [...hours];
        newHours[index][field] = value;
        setHours(newHours);
    };

    const handleSubmit = () => {
        if (!branchId) return;

        // Validation: Close time must be after Open time
        for (const item of hours) {
            if (!item.closed) {
                const openVal = timeToMinutes(item.open);
                const closeVal = timeToMinutes(item.close);
                if (closeVal <= openVal) {
                    toast.error(`${item.day}: Closing time must be after opening time.`);
                    return;
                }
            }
        }

        // Strip _id and other unwanted fields for validation
        const cleanHours = hours.map(({ day, open, close, closed }) => ({
            day,
            open,
            close,
            closed: !!closed
        }));

        updateHours({ id: branchId, data: { workingHours: cleanHours } });
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 space-y-4">
                <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Loading working hours...</p>
            </div>
        );
    }

    const tabs = [
        { name: t("branchHours.tabInfo"), path: `/branch/${branchId}/branch/info` },
        { name: t("branchHours.tabHours"), path: `/branch/${branchId}/branch/hours` },
    ];

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchHours.title")}
                subtitle={t("branchHours.subtitle")}
                items={[
                    branchHomeSegment(branchId, branchName),
                    { label: t("branchHours.branchProfile"), href: `/branch/${branchId}/branch/info` },
                ]}
            />

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
                {tabs.map((tab) => (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={`px-8 py-4 text-sm font-bold transition-all relative ${pathname === tab.path
                            ? "text-brand-500"
                            : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                            }`}
                    >
                        {tab.name}
                        {pathname === tab.path && (
                            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-t-full shadow-[0_-2px_10px_rgba(var(--brand-500),0.4)]"></span>
                        )}
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 min-[1200px]:grid-cols-3 gap-8">
                <div className="min-[1200px]:col-span-2 space-y-4">
                    <ComponentCard title={t("branchHours.cardTitle")} desc={t("branchHours.cardDesc")}>
                        <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
                            {hours.map((item, index) => (
                                <div
                                    key={item.day}
                                    className={`group flex flex-col min-[1200px]:flex-row min-[1200px]:items-center gap-4 min-[1200px]:gap-8 py-8 first:pt-0 last:pb-0 transition-opacity duration-300 ${item.closed ? "opacity-60" : "opacity-100"}`}
                                >
                                    <div className="flex items-center justify-between min-[1200px]:w-48">
                                        <span className={`text-base font-black tracking-tight ${item.closed ? "text-gray-400" : "text-gray-900 dark:text-gray-100"}`}>
                                            {item.day}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleToggleDay(index)}
                                            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${!item.closed ? 'bg-brand-500 shadow-lg shadow-brand-500/20' : 'bg-gray-200 dark:bg-gray-700'}`}
                                        >
                                            <span
                                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${!item.closed ? 'translate-x-[22px]' : 'translate-x-1'}`}
                                            />
                                        </button>
                                    </div>

                                    <div className="flex-1 w-full">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-[1200px]:gap-6">
                                            <div className="w-full sm:flex-1">
                                                <TimePicker
                                                    value={item.open}
                                                    onChange={(val) => handleTimeChange(index, "open", val)}
                                                    disabled={item.closed}
                                                    placeholder="09:00 AM"
                                                    label={t("branchHours.openTime")}
                                                    error={!item.closed && timeToMinutes(item.close) <= timeToMinutes(item.open)}
                                                />
                                            </div>

                                            <div className="hidden min-[1200px]:block">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${item.closed ? "text-gray-300" : "text-gray-400"}`}>to</span>
                                            </div>

                                            <div className="w-full sm:flex-1">
                                                <TimePicker
                                                    value={item.close}
                                                    onChange={(val) => handleTimeChange(index, "close", val)}
                                                    disabled={item.closed}
                                                    placeholder="10:00 PM"
                                                    label={t("branchHours.closeTime")}
                                                    error={!item.closed && timeToMinutes(item.close) <= timeToMinutes(item.open)}
                                                />
                                            </div>
                                        </div>

                                        {!item.closed && timeToMinutes(item.close) <= timeToMinutes(item.open) && (
                                            <p className="text-[10px] font-bold text-red-500 mt-2 animate-in fade-in slide-in-from-left-2 duration-300">
                                                * {t("branchHours.closingTimeError")}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ComponentCard>
                </div>

                <div className="space-y-6">
                    <ComponentCard title={t("branchHours.summaryTitle")} desc={t("branchHours.summaryDesc")}>
                        <div className="space-y-4">
                            <div className="p-5 bg-brand-50/50 dark:bg-brand-500/5 rounded-2xl border border-brand-100 dark:border-brand-500/20">
                                <p className="text-[10px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-[0.2em] mb-2">{t("branchHours.totalOpenDays")}</p>
                                <p className="text-3xl font-black text-brand-900 dark:text-brand-100">
                                    {hours.filter(h => !h.closed).length} <span className="text-lg text-brand-400 dark:text-brand-600">/ 7</span>
                                </p>
                            </div>

                            <div className="space-y-3 pt-2">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">{t("branchHours.businessTips")}</h4>
                                <div className="p-4 rounded-2xl bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
                                    <p className="text-xs text-gray-500 leading-relaxed font-medium italic">
                                        "{t("branchHours.businessTipsQuote")}"
                                    </p>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={handleSubmit}
                            disabled={isPending || hours.some(h => !h.closed && timeToMinutes(h.close) <= timeToMinutes(h.open))}
                            className={`w-full py-4 bg-brand-500 text-white rounded-2xl hover:bg-brand-600 shadow-xl shadow-brand-500/25 transition-all font-black flex items-center justify-center gap-3 active:scale-[0.98] ${isPending || hours.some(h => !h.closed && timeToMinutes(h.close) <= timeToMinutes(h.open)) ? "opacity-70 cursor-not-allowed" : ""}`}
                        >
                            {isPending ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    Saving...
                                </>
                            ) : t("branchHours.saveTimeline")}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const DEFAULT_WORKING_HOURS = [
                                    { day: "Sunday", open: "09:00 AM", close: "10:00 PM", closed: true },
                                    { day: "Monday", open: "09:00 AM", close: "10:00 PM", closed: false },
                                    { day: "Tuesday", open: "09:00 AM", close: "10:00 PM", closed: false },
                                    { day: "Wednesday", open: "09:00 AM", close: "10:00 PM", closed: false },
                                    { day: "Thursday", open: "09:00 AM", close: "10:00 PM", closed: false },
                                    { day: "Friday", open: "09:00 AM", close: "10:00 PM", closed: true },
                                    { day: "Saturday", open: "09:00 AM", close: "10:00 PM", closed: true },
                                ];
                                setHours(DEFAULT_WORKING_HOURS);
                            }}
                            className="w-full py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all font-bold active:scale-[0.98]"
                        >
                            {t("branchHours.resetToDefault")}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
