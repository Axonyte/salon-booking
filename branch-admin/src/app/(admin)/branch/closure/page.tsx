"use client";

import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import DatePicker from "@/components/form/date-picker";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertIcon } from "@/icons";
import { useBranchClosures, useScheduleClosure, useRemoveClosure } from "@/hooks/api/useClosureQueries";

export default function BranchClosure() {
    const pathname = usePathname();
    const [showConfirmation, setShowConfirmation] = useState(false);
    const { data: closures, isLoading } = useBranchClosures();
    const { mutate: scheduleClosure, isPending: isScheduling } = useScheduleClosure();
    const { mutate: removeClosure } = useRemoveClosure();

    const [formData, setFormData] = useState({
        dates: [] as Date[],
        reason: ""
    });

    const handleConfirmClosure = () => {
        scheduleClosure(formData, {
            onSuccess: () => {
                setShowConfirmation(false);
                setFormData({ dates: [], reason: "" });
            }
        });
    };

    const tabs = [
        { name: "Information", path: "/branch/info" },
        { name: "Working Hours", path: "/branch/hours" },
        { name: "Emergency Closure", path: "/branch/closure" },
    ];

    if (isLoading) {
        return <div className="p-10 text-center animate-pulse">Loading closures...</div>;
    }

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Emergency Closure" />

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
                {tabs.map((tab) => (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${pathname === tab.path
                            ? "border-brand-500 text-brand-500"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab.name}
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="Schedule Closure">
                        <div className="space-y-6">
                            <div>
                                <Label>Select Closure Dates</Label>
                                <DatePicker
                                    id="closure-date"
                                    placeholder="Select one or more dates"
                                    onChange={(dates) => setFormData({ ...formData, dates })}
                                />
                                <p className="mt-1 text-xs text-gray-400 italic">Select individual days or a range for the branch to be closed.</p>
                            </div>

                            <div>
                                <Label>Reason for Closure (Optional)</Label>
                                <textarea
                                    rows={3}
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="e.g. Maintenance, Public Holiday, Emergency..."
                                    className="w-full p-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                ></textarea>
                                <p className="mt-1 text-xs text-gray-400 italic">This reason will be shown to customers when they try to book on these dates.</p>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg dark:bg-red-500/10 dark:border-red-500/20 text-red-700 dark:text-red-400 text-sm">
                                <AlertIcon className="w-5 h-5 flex-shrink-0" />
                                <p>Warning: All existing bookings on these dates will be automatically cancelled. Customers will receive notifications.</p>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={() => setShowConfirmation(true)}
                                    disabled={formData.dates.length === 0}
                                    className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Schedule Closure
                                </button>
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Active Closures">
                        <div className="space-y-3">
                            {closures?.length === 0 ? (
                                <div className="text-center py-6">
                                    <p className="text-sm text-gray-400">No upcoming closures scheduled.</p>
                                </div>
                            ) : (
                                closures?.map((closure: any) => (
                                    <div key={closure.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 dark:bg-white/5 dark:border-gray-800">
                                        <div className="flex justify-between items-start">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">{closure.date}</span>
                                            <button
                                                onClick={() => removeClosure(closure.id)}
                                                className="text-xs text-red-500 hover:underline"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">Reason: {closure.reason}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </ComponentCard>
                </div>
            </div>

            {/* Confirmation Modal Placeholder */}
            {showConfirmation && (
                <div className="fixed inset-0 z-99999 flex items-center justify-center p-4 bg-black/50">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-sm w-full shadow-xl">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Confirm Closure</h3>
                        <p className="text-sm text-gray-500 mb-6">Are you sure you want to close the branch on the selected dates? This action is immediate and cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowConfirmation(false)} className="flex-1 py-2 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 dark:border-gray-800">Cancel</button>
                            <button
                                onClick={handleConfirmClosure}
                                disabled={isScheduling}
                                className="flex-1 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-70 flex items-center justify-center gap-2"
                            >
                                {isScheduling ? "Scheduling..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
