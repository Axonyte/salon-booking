"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useBranchAdminInfo, useUpdateBranchInfo, useUploadBranchCover } from "@/hooks/api/useBranchQueries";
import { useProfile } from "@/hooks/useProfile";
import BranchCoverImageField from "@/components/branch/BranchCoverImageField";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import MapPicker from "@/components/common/MapPicker";
import MapViewer from "@/components/common/MapViewer";
import { MapPin } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function BranchInfo() {
    const pathname = usePathname();
    const params = useParams();
    const branchId = params?.id as string;

    const { data: profile } = useProfile();
    const { data: branch, isLoading } = useBranchAdminInfo(branchId);
    const { mutate: updateBranch, mutateAsync: updateBranchAsync, isPending } = useUpdateBranchInfo();
    const uploadCover = useUploadBranchCover(branchId);

    const canEditBranchName =
        profile?.role === "SUPER_ADMIN" || profile?.role === "BRANCH_ADMIN";

    const [isMapModalOpen, setIsMapModalOpen] = useState(false);
    const { t } = useI18n();

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
    });

    useEffect(() => {
        if (branch) {
            setFormData({
                name: branch.name || "",
                phone: branch.phone || "",
                address: branch.address || "",
            });
        }
    }, [branch]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!branchId) return;
        updateBranch({
            id: branchId,
            data: {
                phone: formData.phone,
                address: formData.address,
                ...(canEditBranchName ? { name: formData.name.trim() } : {}),
            },
        });
    };

    const handleSaveMapLocation = async (url: string) => {
        if (!branchId) return;
        try {
            await updateBranchAsync({
                id: branchId,
                data: { mapsUrl: url },
            });
            setIsMapModalOpen(false);
        } catch {
            /* error toast from useUpdateBranchInfo */
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 space-y-4">
                <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Loading branch information...</p>
            </div>
        );
    }

    const tabs = [
        { name: t("branchInfo.tabInfo"), path: `/branch/${branchId}/branch/info` },
        { name: t("branchInfo.tabHours"), path: `/branch/${branchId}/branch/hours` },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchInfo.title")}
                subtitle={t("branchInfo.subtitle")}
                items={[branchHomeSegment(branchId, branch?.name ?? "Branch")]}
            />

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
                {tabs.map((tab) => (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={`px-8 py-4 text-sm font-bold transition-all relative ${pathname === tab.path
                            ? "text-brand-500"
                            : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                            }`}
                    >
                        {tab.name}
                        {pathname === tab.path && (
                            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-t-full shadow-[0_-2px_10px_rgba(var(--brand-500),0.4)]"></span>
                        )}
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1">
                {/* Information Card */}
                <div className="space-y-6">
                    <ComponentCard title={t("branchInfo.cardTitle")} desc={t("branchInfo.cardDesc")}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <BranchCoverImageField
                                coverImageKey={branch?.coverImageKey}
                                canEdit
                                isUploading={uploadCover.isPending}
                                onPickFile={(file) => uploadCover.mutate(file)}
                            />

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">{t("branchInfo.branchName")}</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    disabled={!canEditBranchName}
                                    className={
                                        canEditBranchName
                                            ? "w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                            : "w-full h-12 px-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl text-sm text-gray-400 cursor-not-allowed transition-all"
                                    }
                                />
                                {!canEditBranchName && (
                                        <p className="mt-1.5 ml-1 text-[10px] text-gray-400 italic">
                                        {t("branchInfo.branchNameHint")}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">{t("branchInfo.contactNumber")}</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">{t("branchInfo.fullAddress")}</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                />
                            </div>

                            <div className="md:col-span-2 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        {t("branchInfo.locationOnMap")}
                                    </label>
                                    {canEditBranchName && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => setIsMapModalOpen(true)}
                                            startIcon={<MapPin size={16} />}
                                        >
                                            {t("branchInfo.updateLocation")}
                                        </Button>
                                    )}
                                </div>
                                <MapViewer mapsUrl={branch?.mapsUrl} />
                            </div>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
                <button
                    type="submit"
                    disabled={isPending}
                    className={`px-10 py-4 bg-brand-500 text-white rounded-2xl hover:bg-brand-600 shadow-xl shadow-brand-500/25 transition-all font-bold flex items-center gap-3 active:scale-95 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                    {isPending ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            {t("branchInfo.saving")}
                        </>
                    ) : t("branchInfo.saveChanges")}
                </button>
            </div>

            <Modal
                isOpen={isMapModalOpen}
                onClose={() => setIsMapModalOpen(false)}
                className="max-w-[700px] !rounded-3xl overflow-hidden"
            >
                <div className="p-8">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="h-14 w-14 bg-brand-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                            <MapPin size={28} />
                        </div>
                        <div>
                            <h4 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                                {t("branchInfo.modalTitle")}
                            </h4>
                            <p className="text-sm text-gray-500 font-medium">
                                {t("branchInfo.modalDesc")}{" "}
                                {branch?.name && (
                                    <>
                                        {t("branchInfo.modalCoords")} <strong>{branch.name}</strong>.
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    <MapPicker
                        initialUrl={branch?.mapsUrl}
                        onSave={handleSaveMapLocation}
                        onCancel={() => setIsMapModalOpen(false)}
                    />
                </div>
            </Modal>
        </form>
    );
}
