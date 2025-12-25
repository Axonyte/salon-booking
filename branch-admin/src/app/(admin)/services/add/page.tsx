"use client";

import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { PhotoIcon } from "@/icons";
import { useAddService } from "@/hooks/api/useServiceQueries";
import { useRouter } from "next/navigation";

export default function AddService() {
    const router = useRouter();
    const { mutate: createService, isPending } = useAddService();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        category: "Haircuts",
        price: "",
        duration: "30 min",
        active: true
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createService(formData, {
            onSuccess: () => router.push("/services")
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PageBreadcrumb pageTitle="Add New Service" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Basic Info */}
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="Service Information">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            <div>
                                <Label>Category</Label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                >
                                    <option>Haircuts</option>
                                    <option>Beard & Shaving</option>
                                    <option>Treatments</option>
                                    <option>Combo Deals</option>
                                </select>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Pricing & Timing">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Price ($)</Label>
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

                {/* Media */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Media & Visibility">
                        <div className="space-y-6">
                            <div>
                                <Label>Display Image</Label>
                                <div className="mt-2 flex justify-center rounded-xl border-2 border-dashed border-gray-200 px-6 py-10 dark:border-gray-800">
                                    <div className="text-center">
                                        <PhotoIcon className="mx-auto h-12 w-12 text-gray-300" />
                                        <div className="mt-4 flex text-sm leading-6 text-gray-600 dark:text-gray-400">
                                            <label className="relative cursor-pointer rounded-md font-semibold text-brand-500 hover:text-brand-600">
                                                <span>Upload a file</span>
                                                <input type="file" className="sr-only" />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl dark:bg-white/5 border border-gray-100 dark:border-gray-800">
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">Active Service</p>
                                    <p className="text-xs text-gray-500">Enable for customer booking</p>
                                </div>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={formData.active}
                                        onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end gap-3">
                <Link
                    href="/services"
                    className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 font-medium"
                >
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={isPending}
                    className={`px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all font-medium flex items-center gap-2 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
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
    );
}
