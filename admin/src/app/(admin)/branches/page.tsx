"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Link from "next/link";
import { MapPin, Phone, ArrowRight, Plus } from "lucide-react";
import { useBranches, useCreateBranch } from "@/hooks/useBranches";
import { useI18n } from "@/i18n/I18nProvider";


export default function BranchesPage() {
    const { t } = useI18n();
    const { data: branches = [], isLoading } = useBranches();
    const createBranchMutation = useCreateBranch();
    const { isOpen, openModal, closeModal } = useModal();

    // Form state
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [mapsUrl, setMapsUrl] = useState("");

    const handleCreateBranch = async (e: React.FormEvent) => {
        e.preventDefault();

        await createBranchMutation.mutateAsync({ name, address, phone, mapsUrl: mapsUrl || undefined });
        closeModal();
        resetForm();
    };

    const resetForm = () => {
        setName("");
        setAddress("");
        setPhone("");
        setMapsUrl("");
    };


    return (
        <div className="w-full space-y-6">
            <PageBreadcrumb
                className="mb-10"
                pageTitle={t("branchesPage.title")}
                subtitle={t("branchesPage.subtitle")}
                actions={
                    <Button onClick={openModal} startIcon={<Plus size={18} />} className="shadow-lg shadow-brand-500/20">
                        {t("branchesPage.newBranch")}
                    </Button>
                }
            />

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            ) : branches.length === 0 ? (
                <div className="text-center py-32 bg-white/50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-xl shadow-gray-200/20 dark:shadow-none">
                        <MapPin size={48} className="text-gray-300 dark:text-gray-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">{t("branchesPage.emptyTitle")}</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                        {t("branchesPage.emptyDesc")}
                    </p>
                    <Button onClick={openModal} startIcon={<Plus size={18} />}>
                        {t("branchesPage.createFirst")}
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {branches.map((branch) => (
                        <div
                            key={branch.id}
                            className="group relative overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 hover:-translate-y-1"
                        >
                            <Link
                                href={`/branches/${branch.id}`}
                                className="absolute inset-0 z-0"
                                aria-label={`View details for ${branch.name}`}
                            />

                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>

                            <div className="relative z-10 pointer-events-none">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="h-14 w-14 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500 shadow-inner">
                                        <MapPin size={24} />
                                    </div>
                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${branch.isActive !== false
                                        ? 'bg-success/10 text-success'
                                        : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                        }`}>
                                        {branch.isActive !== false ? t("branchesPage.active") : t("branchesPage.inactive")}
                                    </span>
                                </div>

                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">
                                    {branch.name}
                                </h3>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                        <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                                        <span className="line-clamp-2">{branch.address}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                        <Phone size={16} className="flex-shrink-0" />
                                        <span>{branch.phone || "+1 234 567 890"}</span>
                                    </div>
                                    {branch.mapsUrl && (
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                            <MapPin size={16} className="flex-shrink-0" />
                                            <a
                                                href={branch.mapsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-brand-500 hover:underline truncate pointer-events-auto"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {t("branchesPage.viewOnMaps")}
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-400 group-hover:text-brand-500 transition-colors">
                                        <span className="text-xs font-bold uppercase tracking-widest">{t("branchesPage.viewDetails")}</span>
                                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Branch Modal */}
            <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[600px] m-4">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-12 w-12 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center dark:bg-brand-500/10">
                            <Plus size={20} />
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                            {t("branchesPage.createTitle")}
                        </h4>
                    </div>
                    <p className="mb-6 text-sm text-gray-500">
                        {t("branchesPage.createDesc")}
                    </p>

                    <form onSubmit={handleCreateBranch} className="space-y-5">
                        <div>
                            <Label>{t("branchesPage.branchName")}</Label>
                            <Input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={t("branchesPage.branchNamePlaceholder")}
                                required
                            />
                        </div>

                        <div>
                            <Label>{t("branchesPage.address")}</Label>
                            <Input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder={t("branchesPage.addressPlaceholder")}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>{t("branchesPage.phone")}</Label>
                                <Input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 234 567 890"
                                    required
                                />
                            </div>

                            <div>
                                <Label>{t("branchesPage.mapsUrl")}</Label>
                                <Input
                                    type="url"
                                    value={mapsUrl}
                                    onChange={(e) => setMapsUrl(e.target.value)}
                                    placeholder="https://maps.google.com/..."
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-8">
                            <Button type="button" variant="outline" className="w-full" onClick={closeModal} disabled={createBranchMutation.isPending}>
                                {t("branchesPage.cancel")}
                            </Button>
                            <Button type="submit" className="w-full" loading={createBranchMutation.isPending}>
                                {t("branchesPage.createBranch")}
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
}
