"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { useService, useUpdateService } from "@/hooks/api/useServiceQueries";
import { useRouter, useParams } from "next/navigation";
import { useBranches, useBranch } from "@/hooks/useBranches";
import Select from "@/components/form/Select";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function EditService() {
    const router = useRouter();
    const params = useParams();
    const branchIdFromParams = params?.id as string;
    const serviceId = params?.serviceId as string;
    const { data: branches = [] } = useBranches();
    const { data: branch } = useBranch(branchIdFromParams);
    const branchName = branch?.name ?? branches.find((b) => b.id === branchIdFromParams)?.name ?? "Branch";
    const { data: service, isLoading, isError } = useService(serviceId);
    const { mutate: updateService, isPending } = useUpdateService();
    const { t } = useI18n();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        duration: "30 min",
        branchId: "",
    });

    useEffect(() => {
        if (service) {
            setFormData({
                name: service.name,
                description: service.description,
                price: service.price.toString(),
                duration: service.duration,
                branchId: service.branchId,
            });
        }
    }, [service]);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <PageBreadcrumb
                    pageTitle={t("serviceEdit.title")}
                    subtitle={t("serviceEdit.subtitle")}
                    items={[
                        branchHomeSegment(branchIdFromParams, branchName),
                        { label: t("serviceEdit.servicesLabel"), href: `/branch/${branchIdFromParams}/services` },
                    ]}
                />
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <div className="grid grid-cols-1 gap-6">
                    <div className="shadow-sm rounded-2xl bg-white dark:bg-white/[0.03] p-6 h-64 animate-pulse"></div>
                    <div className="shadow-sm rounded-2xl bg-white dark:bg-white/[0.03] p-6 h-32 animate-pulse"></div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-10 text-center">
                <p className="text-red-500 mb-4">{t("serviceEdit.loadError")}</p>
                <Link
                    href={`/branch/${branchIdFromParams}/services`}
                    aria-label="Back to services"
                    className="inline-flex items-center text-purple-600 hover:underline"
                >
                    <ArrowLeft size={18} />
                </Link>
            </div>
        );
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.branchId) return alert("Please select a branch");

        const payload = {
            name: formData.name,
            description: formData.description,
            price: parseFloat(formData.price),
            duration: formData.duration,
            branchId: formData.branchId,
        };
        updateService({ id: serviceId, data: payload }, {
            onSuccess: () => router.push(`/branch/${formData.branchId}/services`)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PageBreadcrumb
                pageTitle={t("serviceEdit.title")}
                subtitle={t("serviceEdit.subtitle")}
                items={[
                    branchHomeSegment(branchIdFromParams, branchName),
                    { label: t("serviceEdit.servicesLabel"), href: `/branch/${branchIdFromParams}/services` },
                ]}
            />

            <div className="grid grid-cols-1 gap-6">
                <ComponentCard title={t("serviceEdit.cardServiceInfo")}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <Label>{t("serviceEdit.selectBranch")}</Label>
                            <Select
                                options={branches.map(b => ({ value: b.id, label: b.name }))}
                                defaultValue={formData.branchId}
                                onChange={(val) => setFormData({ ...formData, branchId: val })}
                                placeholder={t("serviceEdit.chooseBranch")}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Label>{t("serviceEdit.serviceName")}</Label>
                            <Input
                                type="text"
                                placeholder="e.g. Master Beard Grooming"
                                value={formData.name}
                                onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Label>{t("serviceEdit.description")}</Label>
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

                <ComponentCard title={t("serviceEdit.cardPricingTiming")}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>{t("serviceEdit.price")}</Label>
                            <Input
                                type="text"
                                placeholder="30.00"
                                value={formData.price}
                                onChange={(e: any) => setFormData({ ...formData, price: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("serviceEdit.duration")}</Label>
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
                    {t("serviceEdit.cancel")}
                </Link>
                <button
                    type="submit"
                    disabled={isPending}
                    className={`px-8 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium flex items-center gap-2 shadow-lg shadow-purple-500/20 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                    {isPending ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            {t("serviceEdit.updating")}
                        </>
                    ) : t("serviceEdit.updateService")}
                </button>
            </div>
        </form>
    );
}
