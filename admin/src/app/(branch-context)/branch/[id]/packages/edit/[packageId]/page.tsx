"use client";
import React, { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useServices } from "@/hooks/api/useServiceQueries";
import { usePackage, useUpdatePackage } from "@/hooks/api/usePackageQueries";
import { useBranches, useBranch } from "@/hooks/useBranches";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import Select from "@/components/form/Select";
import { ChevronLeftIcon, CheckLineIcon } from "@/icons";
import Link from "next/link";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

export default function EditPackagePage() {
    const router = useRouter();
    const params = useParams();
    const branchIdFromParams = params?.id as string;
    const packageId = params?.packageId as string;
    const { data: branches = [] } = useBranches();
    const { data: branch } = useBranch(branchIdFromParams);
    const branchName = branch?.name ?? "Branch";
    const { formatAmount } = useAmountDisplay();

    const { data: pkg, isLoading: isPkgLoading } = usePackage(packageId);

    const [form, setForm] = React.useState({
        name: "",
        description: "",
        price: "",
        branchId: "",
        selectedServices: [] as string[]
    });

    const [serviceSearch, setServiceSearch] = React.useState("");
    const { data: services = [], isLoading: isServicesLoading } = useServices(form.branchId);
    const { mutate: updatePackage, isPending } = useUpdatePackage();

    const filteredServices = services
        ?.filter((s: any) => s.isActive)
        ?.filter((s: any) => s.name.toLowerCase().includes(serviceSearch.toLowerCase()));

    useEffect(() => {
        if (pkg) {
            setForm({
                name: pkg.name || "",
                description: pkg.description || "",
                price: pkg.price?.toString() || "",
                branchId: pkg.branchId || branchIdFromParams,
                selectedServices: pkg.services?.map((s: any) => s.id || s._id || s) || []
            });
        }
    }, [pkg, branchIdFromParams]);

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
            onSuccess: () => router.push(`/branch/${form.branchId || branchIdFromParams}/packages`)
        });
    };

    if (isPkgLoading) {
        return <div className="p-10 text-center">Loading package...</div>;
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 pb-10">
            <PageBreadcrumb
                pageTitle="Edit Package"
                subtitle="Update your branch bundle details."
                items={[
                    branchHomeSegment(branchIdFromParams, branchName),
                    {
                        label: "Service Packages",
                        href: `/branch/${form.branchId || branchIdFromParams}/packages`,
                    },
                ]}
                actions={
                    <Link
                        href={`/branch/${form.branchId || branchIdFromParams}/packages`}
                        className="p-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-500 hover:text-purple-500 transition-colors"
                        aria-label="Back to packages"
                    >
                        <ChevronLeftIcon className="w-5 h-5" />
                    </Link>
                }
            />

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: General Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-4">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">General Information</h3>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Select Branch</label>
                            <Select
                                options={branches.map(b => ({ value: b.id, label: b.name }))}
                                defaultValue={form.branchId}
                                onChange={(val) => setForm({ ...form, branchId: val, selectedServices: [] })}
                                placeholder="Choose a branch"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Package Name</label>
                            <input
                                required
                                type="text"
                                placeholder="e.g. Wedding Grooming Package"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 transition-all font-medium"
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
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 transition-all resize-none font-medium"
                            />
                        </div>
                    </div>

                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Included Services</h3>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search services..."
                                    value={serviceSearch}
                                    onChange={(e) => setServiceSearch(e.target.value)}
                                    className="w-full sm:w-64 px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 transition-all font-medium"
                                />
                            </div>
                        </div>

                        {isServicesLoading ? (
                            <div className="py-10 text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
                                <p className="text-sm text-gray-500">Loading services...</p>
                            </div>
                        ) : filteredServices.length === 0 ? (
                            <div className="py-10 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl">
                                <p className="text-sm text-gray-500">{serviceSearch ? "No matching services found." : "No active services available for this branch."}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {filteredServices.map((service: any) => (
                                <div
                                    key={service.id}
                                    onClick={() => handleServiceToggle(service.id)}
                                    className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center justify-between group ${form.selectedServices.includes(service.id)
                                        ? "bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:border-purple-500/50"
                                        : "bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-gray-800 hover:border-purple-100"
                                        }`}
                                >
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold ${form.selectedServices.includes(service.id) ? "text-brand-600 dark:text-brand-400" : "text-gray-800 dark:text-white"}`}>{service.name}</span>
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
                        )}
                    </div>
                </div>

                {/* Right Side: Pricing & Actions */}
                <div className="space-y-6">
                    <div className="p-6 bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm space-y-6">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Pricing</h3>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Package Special Price</label>
                            <input
                                required
                                type="number"
                                placeholder="0.00"
                                value={form.price}
                                onChange={e => setForm({ ...form, price: e.target.value })}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 transition-all font-bold text-lg"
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
                                    <span className="text-purple-500">{form.price ? formatAmount(Number(form.price)) : formatAmount(0)}</span>
                                </li>
                            </ul>
                        </div>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full py-4 bg-purple-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-70"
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
