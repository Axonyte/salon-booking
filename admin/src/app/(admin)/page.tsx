"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Building2, Users, Calendar, TrendingUp, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";
import { formatDistanceToNow } from "date-fns";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

export default function Dashboard() {
  const { formatAmount, isCurrency } = useAmountDisplay();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: dashboardService.getStats,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb pageTitle="Dashboard" subtitle="Network-wide overview and live activity." />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb pageTitle="Dashboard" subtitle="Network-wide overview and live activity." />
        <div className="p-6 text-center bg-error/10 text-error rounded-xl">
          <p className="font-bold">Failed to load dashboard data</p>
          <p className="text-sm">Please check your connection and try again.</p>
        </div>
      </div>
    );
  }

  const { stats, activity } = data || { stats: { totalBranches: 0, totalAdmins: 0, todayBookings: 0, todayRevenue: 0 }, activity: [] };

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="Dashboard" subtitle="Network-wide overview and live activity." />
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/10">
              <Building2 size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalBranches}</p>
              <p className="text-sm text-gray-500">Total Branches</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 text-success">
              <Users size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalAdmins}</p>
              <p className="text-sm text-gray-500">Branch Admins</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500 dark:bg-orange-500/10">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.todayBookings}</p>
              <p className="text-sm text-gray-500">Today&apos;s Bookings</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-500 dark:bg-purple-500/10">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{formatAmount(stats.todayRevenue)}</p>
              <p className="text-sm text-gray-500">{isCurrency ? "Today&apos;s Revenue" : "Today&apos;s Units"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Recent Activity</h2>
          <div className="space-y-4">
            {activity.length > 0 ? (
              activity.map((item, i) => (
                <div key={i} className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 dark:border-gray-800">
                  <div className="flex gap-3 items-start">
                    <div className="mt-1 p-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400">
                      <Clock size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{item.action}</p>
                      <p className="text-sm text-gray-500">{item.branch}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 capitalize">
                    {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic py-4">No recent activity found.</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <a href="/branches" className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/50 dark:border-gray-800 dark:hover:bg-brand-500/10">
              <Building2 size={24} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Manage Branches</span>
            </a>
            <a href="/branch-admins" className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/50 dark:border-gray-800 dark:hover:bg-brand-500/10">
              <Users size={24} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Manage Admins</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
