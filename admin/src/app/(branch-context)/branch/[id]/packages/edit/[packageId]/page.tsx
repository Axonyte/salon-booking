"use client";
import React, { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useServices } from "@/hooks/api/useServiceQueries";
import { usePackage, useUpdatePackage } from "@/hooks/api/usePackageQueries";
import { ChevronLeftIcon, CheckLineIcon } from "@/icons";
import Link from "next/link";

export default function EditPackagePage() {
    const router = useRouter();
    const params = useParams();
    const branchId = params?.id as string;
    const packageId = params?.packageId as string;

    const { data: pkg, isLoading: isPkgLoading } = usePackage(packageId);
    const { data: services } = useServices(branchId);
    const { mutate: updatePackage, isPending } = useUpdatePackage();

    const [form, setForm] = React.useState({
        name: "",
        description: "",
        price: "",
        selectedServices: [] as string[]
    });

    useEffect(() => {
        if (pkg) {
            setForm({
                name: pkg.name || "",
                description: pkg.description || "",
                price: pkg.price?.toString() || "",
                selectedServices: pkg.services?.map((s: any) => s.id || s._id || s) || []
            });
        }
    }, [pkg]);

    const handleServiceToggle = (serviceId: string) => {
        setForm(prev => ({
            ...prev,
            selectedServices: prev.selectedServices.includes(serviceId)
                ? prev.selectedServices.filter(id => id !== serviceId)
                : [...prev.selectedServices, serviceId]
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.selectedServices.length === 0) return alert("Select at least one service");

        updatePackage({
            id: packageId,
            data: {
                name: form.name,
                description: form.description,
                price: parseFloat(form.price),
                services: form.selectedServices,
            }
        }, {
            onSuccess: () => router.push(`/branch/${branchId}/packages`)
        });
    };

    if (isPkgLoading) {
        return <div className="p-10 text-center">Loading package...</div>;
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 pb-10 px-4 sm:px-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href={`/branch/${branchId}/packages`}
                    className="p-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-500 hover:text-brand-500 transition-colors"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Edit Package</h2>
                    <p className="text-sm text-gray-500">Update your branch bundle details.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: General Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-4">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">General Information</h3>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Package Name</label>
                            <input
                                required
                                type="text"
                                placeholder="e.g. Wedding Grooming Package"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Description</label>
                            <textarea
                                required
                                rows={4}
                                placeholder="Describe what's included and its benefits..."
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all resize-none"
                            />
                        </div>
                    </div>

                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-4">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Included Services</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {services?.map((service: any) => (
                                <div
                                    key={service.id}
                                    onClick={() => handleServiceToggle(service.id)}
                                    className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center justify-between group ${form.selectedServices.includes(service.id)
                                        ? "bg-brand-50 border-brand-200 dark:bg-brand-500/10 dark:border-brand-500/50"
                                        : "bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-gray-800 hover:border-brand-100"
                                        }`}
                                >
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold ${form.selectedServices.includes(service.id) ? "text-brand-600 dark:text-brand-400" : "text-gray-800 dark:text-white"}`}>{service.name}</span>
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold uppercase ${service.isGlobal ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' : 'bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400'}`}>
                                                {service.isGlobal ? 'Global' : 'Branch'}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-gray-400 font-medium uppercase mt-1">{service.duration} mins</span>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${form.selectedServices.includes(service.id)
                                        ? "bg-brand-500 text-white"
                                        : "bg-gray-200 dark:bg-white/10 text-transparent"
                                        }`}>
                                        <CheckLineIcon className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side: Pricing & Actions */}
                <div className="space-y-6">
                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Pricing</h3>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Package Special Price ($)</label>
                            <input
                                required
                                type="number"
                                placeholder="0.00"
                                value={form.price}
                                onChange={e => setForm({ ...form, price: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-bold text-lg"
                            />
                            <p className="text-[10px] text-gray-400 italic mt-2">* This price will override individual service costs.</p>
                        </div>

                        <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                            <ul className="space-y-3">
                                <li className="flex justify-between text-xs font-semibold text-gray-500">
                                    <span>Selected Services:</span>
                                    <span className="text-gray-800 dark:text-white">{form.selectedServices.length}</span>
                                </li>
                                <li className="flex justify-between text-base font-bold text-gray-800 dark:text-white">
                                    <span>Package Total:</span>
                                    <span className="text-brand-500">${form.price || "0"}</span>
                                </li>
                            </ul>
                        </div>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full py-4 bg-brand-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20 disabled:opacity-70"
                        >
                            {isPending ? "Updating..." : "Update Package"}
                        </button>
                    </div>

                    <p className="text-center text-xs text-gray-400 px-4">
                        Changes to the package will be reflected immediately in active bookings.
                    </p>
                </div>
            </form>
        </div>
    );
}
