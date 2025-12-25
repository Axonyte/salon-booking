"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BranchInfo() {
    const pathname = usePathname();

    const tabs = [
        { name: "Information", path: "/branch/info" },
        { name: "Working Hours", path: "/branch/hours" },
        { name: "Emergency Closure", path: "/branch/closure" },
    ];

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Branch Profile" />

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
                {/* Main Info */}
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="General Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Branch Name</Label>
                                <Input type="text" value="Main Downtown Salon" disabled />
                                <p className="mt-1 text-xs text-gray-400">Name is locked by system admin.</p>
                            </div>
                            <div>
                                <Label>Contact Number</Label>
                                <Input type="text" defaultValue="+971 50 123 4567" />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Address</Label>
                                <Input type="text" defaultValue="Sheikh Zayed Road, Dubai, UAE" />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Google Maps Link</Label>
                                <Input type="text" defaultValue="https://maps.google.com/?q=..." />
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                {/* Status Card */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Operational Status">
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl dark:bg-green-500/10 mb-4">
                            <div>
                                <p className="text-sm font-bold text-green-700 dark:text-green-500">Currently Open</p>
                                <p className="text-xs text-green-600/80 dark:text-green-500/80">Customers can book slots</p>
                            </div>
                            <div className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-sm text-gray-500">To temporarily close the branch, toggle the switch above. This will hide the branch from customer discovery immediately.</p>
                            <button className="w-full py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium transition-colors">
                                Force Close All Slots Today
                            </button>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end">
                <button className="px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors font-medium">
                    Update Information
                </button>
            </div>
        </div>
    );
}
