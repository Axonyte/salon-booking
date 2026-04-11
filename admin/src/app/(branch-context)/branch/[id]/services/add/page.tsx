"use client";

import React, { useState } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { useAddService } from "@/hooks/api/useServiceQueries";
import { useRouter, useParams } from "next/navigation";
import { useBranches, useBranch } from "@/hooks/useBranches";
import Select from "@/components/form/Select";

export default function AddService() {
    const router = useRouter();
    const params = useParams();
    const branchIdFromParams = params?.id as string;
    const { data: branches = [] } = useBranches();
    const { data: branch } = useBranch(branchIdFromParams);
    const branchName = branch?.name ?? branches.find((b) => b.id === branchIdFromParams)?.name ?? "Branch";
    const { mutate: createService, isPending } = useAddService();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        duration: "30 min",
        branchId: branchIdFromParams || "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.branchId) return alert("Please select a branch");

        const payload = {
            ...formData,
            price: parseFloat(formData.price),
            branchId: formData.branchId,
        };
        createService(payload, {
            onSuccess: () => router.push(`/branch/${formData.branchId}/services`)
        });
    };

    return (
        <div className="max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <form onSubmit={handleSubmit} className="space-y-6">
                <PageBreadcrumb
                    pageTitle="Add New Service"
                    subtitle="Name, price, duration, and branch for this offering."
                    items={[
                        branchHomeSegment(branchIdFromParams, branchName),
                        { label: "Services", href: `/branch/${branchIdFromParams}/services` },
                    ]}
                />

                <div className="grid grid-cols-1 gap-6">
                    <ComponentCard title="Service Information">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <Label>Select Branch</Label>
                                <Select
                                    options={branches.map(b => ({ value: b.id, label: b.name }))}
                                    defaultValue={formData.branchId}
                                    onChange={(val) => setFormData({ ...formData, branchId: val })}
                                    placeholder="Choose a branch"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Service Name</Label>
                                <Input
                                    type="text"
                                    placeholder="e.g. Master Beard Grooming"
                                    value={formData.name}
                                    onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Description</Label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Describe the service in detail..."
                                    className="w-full p-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                ></textarea>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Pricing & Timing">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Price</Label>
                                <Input
                                    type="text"
                                    placeholder="30.00"
                                    value={formData.price}
                                    onChange={(e: any) => setFormData({ ...formData, price: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Duration</Label>
                                <select
                                    value={formData.duration}
                                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                    className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                >
                                    <option>15 min</option>
                                    <option>30 min</option>
                                    <option>45 min</option>
                                    <option>60 min</option>
                                    <option>90 min</option>
                                </select>
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                <div className="flex justify-end gap-3">
                    <Link
                        href={`/branch/${formData.branchId || branchIdFromParams}/services`}
                        className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 font-medium"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isPending}
                        className={`px-8 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium flex items-center gap-2 shadow-lg shadow-purple-500/20 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                    >
                        {isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Creating...
                            </>
                        ) : "Create Service"}
                    </button>
                </div>
            </form>
        </div>
    );
}
