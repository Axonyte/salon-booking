"use client";

import React from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import { BellIcon, CalenderIcon, InfoIcon, AlertIcon } from "@/icons";
import { useNotifications, useMarkAllRead, useDismissNotification } from "@/hooks/api/useNotificationQueries";
import { useParams } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

const ICON_MAP: Record<string, any> = {
    booking: { icon: CalenderIcon, color: "text-brand-500", bg: "bg-brand-50" },
    system: { icon: InfoIcon, color: "text-blue-500", bg: "bg-blue-50" },
    warning: { icon: AlertIcon, color: "text-orange-500", bg: "bg-orange-50" },
    error: { icon: AlertIcon, color: "text-red-500", bg: "bg-red-50" },
};

export default function Notifications() {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { data: notifications, isLoading, isError } = useNotifications(branchId);
    const { mutate: markAllRead } = useMarkAllRead();
    const { mutate: dismissNotif } = useDismissNotification();
    const { t } = useI18n();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="h-8 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <div className="space-y-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-24 bg-white border border-gray-200 rounded-2xl animate-pulse dark:bg-white/5 dark:border-gray-800"></div>
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">{t("branchNotifications.loadError")}</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            <PageBreadcrumb
                pageTitle={t("branchNotifications.title")}
                subtitle={t("branchNotifications.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <button
                        type="button"
                        onClick={() => markAllRead()}
                        className="text-xs sm:text-sm font-medium text-brand-500 hover:underline whitespace-nowrap"
                    >
                        {t("branchNotifications.markAllRead")}
                    </button>
                }
            />

            <div className="space-y-4">
                {notifications?.map((notif: any) => {
                    const config = ICON_MAP[notif.type] || ICON_MAP.system;
                    const Icon = config.icon;
                    return (
                        <div key={notif.id} className="flex gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors dark:bg-white/[0.03] dark:border-gray-800">
                            <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${config.bg}`}>
                                <Icon className={`w-5 h-5 ${config.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-sm font-bold text-gray-800 dark:text-white">{notif.title}</h3>
                                    <span className="text-xs text-gray-400 whitespace-nowrap">{notif.time}</span>
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                    {notif.message}
                                </p>
                                <div className="mt-3">
                                    <button
                                        onClick={() => dismissNotif(notif.id)}
                                        className="text-xs font-medium text-gray-400 hover:text-gray-600"
                                    >
                                        {t("branchNotifications.dismiss")}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {notifications && notifications.length > 0 && (
                <div className="text-center py-10">
                    <button className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:bg-white/5 dark:border-gray-800 dark:text-gray-400">
                        {t("branchNotifications.loadMore")}
                    </button>
                </div>
            )}
        </div>
    );
}
