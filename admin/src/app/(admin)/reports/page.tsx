"use client";

import React from "react";
import { BarChart3, TrendingUp, Users, Calendar, ArrowUpRight, ArrowDownRight, Building2 } from "lucide-react";

export default function GlobalReportsPage() {
    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Global Reports & Analytics</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive business performance insights</p>
                </div>
                <div className="flex gap-2">
                    <button className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 shadow-sm">
                        Monthly
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20">
                        Generate Report
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value="$45,231.89"
                    trend="+12.5%"
                    trendUp={true}
                    icon={<TrendingUp className="text-emerald-500" />}
                />
                <StatCard
                    title="Total Bookings"
                    value="1,284"
                    trend="+5.2%"
                    trendUp={true}
                    icon={<Calendar className="text-blue-500" />}
                />
                <StatCard
                    title="Active Customers"
                    value="843"
                    trend="-2.4%"
                    trendUp={false}
                    icon={<Users className="text-purple-500" />}
                />
                <StatCard
                    title="New Branches"
                    value="4"
                    trend="+1"
                    trendUp={true}
                    icon={<Building2 className="text-orange-500" />}
                />
            </div>

            {/* Placeholder for charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center">
                    <div className="p-4 bg-brand-50 dark:bg-brand-500/10 rounded-full mb-4">
                        <BarChart3 size={32} className="text-brand-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Revenue Analytics Chart</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">Detailed revenue trends across all branches will be visualized here.</p>
                </div>
                <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center">
                    <div className="p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-full mb-4">
                        <TrendingUp size={32} className="text-indigo-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Service Popularity</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">Insights into the most requested services globally.</p>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, trend, trendUp, icon }: any) {
    return (
        <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-gray-50 dark:bg-white/5 rounded-xl">
                    {icon}
                </div>
                <span className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${trendUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10'
                    }`}>
                    {trendUp ? <ArrowUpRight size={14} className="mr-0.5" /> : <ArrowDownRight size={14} className="mr-0.5" />}
                    {trend}
                </span>
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
            </div>
        </div>
    );
}
