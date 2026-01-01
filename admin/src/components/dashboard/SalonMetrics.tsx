"use client";

import React from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon, CalenderIcon, GroupIcon, DollarLineIcon } from "@/icons";
import { useDashboardMetrics } from "@/hooks/api/useDashboardQueries";
import CardSkeleton from "../ui/skeleton/CardSkeleton";

export const SalonMetrics = ({ branchId }: { branchId: string }) => {
    const { data: metrics, isLoading, isError } = useDashboardMetrics(branchId);

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
                {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
            </div>
        );
    }

    if (isError) {
        return <div className="p-4 text-red-500 bg-red-50 rounded-xl">Failed to load dashboard metrics.</div>;
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {metrics?.map((metric, index) => {
                const Icon = metric.icon === "CalenderIcon" ? CalenderIcon :
                    metric.icon === "GroupIcon" ? GroupIcon :
                        metric.icon === "DollarLineIcon" ? DollarLineIcon : CalenderIcon;

                return (
                    <div key={index} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${metric.color === "brand" ? "bg-blue-50 dark:bg-blue-500/10" :
                            metric.color === "success" ? "bg-green-50 dark:bg-green-500/10" :
                                metric.color === "blue" ? "bg-blue-50 dark:bg-blue-500/10" : "bg-orange-50 dark:bg-orange-500/10"
                            }`}>
                            <Icon className={`size-6 ${metric.color === "brand" ? "text-blue-600" :
                                metric.color === "success" ? "text-green-600" :
                                    metric.color === "blue" ? "text-blue-600" : "text-orange-600"
                                }`} />
                        </div>
                        <div className="flex items-end justify-between mt-5">
                            <div>
                                <span className="text-sm text-gray-500 dark:text-gray-400">{metric.title}</span>
                                <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">{metric.value}</h4>
                            </div>
                            {metric.change && (
                                <Badge color={metric.change.startsWith("+") ? "success" : "error"}>
                                    {metric.change.startsWith("+") ? <ArrowUpIcon /> : <ArrowDownIcon />}
                                    {metric.change.replace(/[+-]/, "")}
                                </Badge>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
