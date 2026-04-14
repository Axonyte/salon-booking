"use client";

import React, { useState } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { UserCircleIcon } from "@/icons";
import Link from "next/link";
import { useAddBarber } from "@/hooks/api/useBarberQueries";
import { useRouter, useParams } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

export default function AddBarber() {
    const router = useRouter();
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { mutate: addBarber, isPending } = useAddBarber();
    const { t } = useI18n();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const generatePassword = () => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let password = "";
        for (let i = 0; i < 12; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setFormData(prev => ({ ...prev, password }));
    };



    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Ensure branchId is present
        if (!branchId) {
            console.error("branchId is missing!", { params, branchId });
            return;
        }

        console.log("Creating barber with:", { ...formData, branchId });

        addBarber({ ...formData, branchId }, {
            onSuccess: () => {
                router.push(`/branch/${branchId}/barbers`);
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PageBreadcrumb
                pageTitle={t("addBarber.title")}
                subtitle={t("addBarber.subtitle")}
                items={[
                    branchHomeSegment(branchId, branchName),
                    { label: t("addBarber.barbersLabel"), href: `/branch/${branchId}/barbers` },
                ]}
            />

            {/* Content */}
            <div className="xl:col-span-3 space-y-6">
                <ComponentCard title={t("addBarber.cardTitle")}>
                    <div className="space-y-6 max-w-[1600px] mx-auto py-4">
                        <div>
                            <Label>{t("addBarber.fullName")}</Label>
                            <Input
                                type="text"
                                placeholder={t("addBarber.fullNamePlaceholder")}
                                value={formData.name}
                                onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <Label>{t("addBarber.emailAddress")}</Label>
                            <Input
                                type="email"
                                placeholder="barber@salon.com"
                                value={formData.email}
                                onChange={(e: any) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                            <p className="mt-1 text-xs text-gray-400">{t("addBarber.emailHint")}</p>
                        </div>

                        <div>
                            <Label>{t("addBarber.initialPassword")}</Label>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <Input
                                        type="text"
                                        placeholder={t("addBarber.passwordPlaceholder")}
                                        value={formData.password}
                                        onChange={(e: any) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={generatePassword}
                                    className="inline-flex items-center px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 bg-white shadow-sm dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 transition-colors"
                                >
                                    {t("addBarber.generate")}
                                </button>
                            </div>
                            <p className="mt-1 text-xs text-gray-400">{t("addBarber.passwordHint")}</p>
                        </div>
                    </div>
                </ComponentCard>

                <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100 dark:bg-blue-500/10 dark:border-blue-500/20 max-w-[1600px] mx-auto">
                    <div className="p-2 bg-blue-500 rounded-lg text-white">
                        <UserCircleIcon className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-blue-900 dark:text-blue-400">{t("addBarber.whatsNext")}</p>
                        <p className="text-xs text-blue-700 dark:text-blue-500 mt-1 leading-relaxed">
                            {t("addBarber.whatsNextDesc")}
                        </p>
                    </div>
                </div>



                <div className="flex justify-end gap-3">
                    <Link
                        href={`/branch/${branchId}/barbers`}
                        className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300"
                    >
                        {t("addBarber.cancel")}
                    </Link>
                    <button
                        type="submit"
                        disabled={isPending}
                        className={`px-6 py-2.5 rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all flex items-center gap-2 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                    >
                        {isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                {t("addBarber.saving")}
                            </>
                        ) : t("addBarber.saveBarber")}
                    </button>
                </div>
            </div>
        </form>
    );
}
