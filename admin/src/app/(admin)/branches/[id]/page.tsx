"use client";
import React, { useState, use, useMemo } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import { MapPin, Phone, BarChart3, ArrowLeft, ShieldCheck, UserPlus, Trash2, Users, AlertTriangle, Pencil } from "lucide-react";

import Link from "next/link";
import { useBranch, useDeleteBranch } from "@/hooks/useBranches";
import { useAdmins, useAssignAdmin } from "@/hooks/useAdmins";
import BranchCoverImageField from "@/components/branch/BranchCoverImageField";
import { useProfile } from "@/hooks/useProfile";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function BranchDetailPage({ params }: PageProps) {
    const { t } = useI18n();
    const { id } = use(params);
    const router = useRouter();

    // React Query hooks
    const { data: branch, isLoading } = useBranch(id);
    const { data: profile } = useProfile();
    const { data: allAdmins = [] } = useAdmins();
    const assignAdminMutation = useAssignAdmin();
    const deleteBranchMutation = useDeleteBranch();
    const isSuperAdmin = profile?.role === "SUPER_ADMIN";

    // Assign modal
    const { isOpen, openModal, closeModal } = useModal();
    const [selectedAdminId, setSelectedAdminId] = useState<string>("");

    // Unassign confirmation modal
    const [unassignModalOpen, setUnassignModalOpen] = useState(false);
    const [adminToUnassign, setAdminToUnassign] = useState<any>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);


    const branchId = branch?.id;
    const admins = useMemo(() =>
        allAdmins.filter(a => a.branchId === branchId),
        [allAdmins, branchId]
    );
    const unassignedAdmins = useMemo(() =>
        allAdmins.filter(a => !a.branchId),
        [allAdmins]
    );

    const handleAssignAdmin = async () => {
        if (!selectedAdminId) return;

        await assignAdminMutation.mutateAsync({
            adminId: selectedAdminId,
            branchId: branchId ?? null,
        });

        closeModal();
        setSelectedAdminId("");
    };

    const openUnassignModal = (admin: any) => {
        setAdminToUnassign(admin);
        setUnassignModalOpen(true);
    };

    const closeUnassignModal = () => {
        setAdminToUnassign(null);
        setUnassignModalOpen(false);
    };

    const handleUnassignAdmin = async () => {
        if (!adminToUnassign) return;

        const adminId = adminToUnassign.id;
        await assignAdminMutation.mutateAsync({
            adminId,
            branchId: null,
        });

        closeUnassignModal();
    };

    const handleDeleteBranch = async () => {
        if (!branch) return;

        await deleteBranchMutation.mutateAsync(branch.id);
        setDeleteModalOpen(false);
        router.push("/branches");
    };

    if (isLoading) {
        return (
            <div className="w-full flex items-center justify-center min-h-[500px]">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    if (!branch) {
        return (
            <div className="w-full">
                <Link href="/branches" aria-label={t("branchDetail.backToNetwork")} className="inline-flex items-center text-brand-500 mb-6 font-bold">
                    <ArrowLeft size={20} />
                </Link>
                <div className="text-center py-32 bg-white/50 rounded-2xl border border-dashed border-gray-100 font-medium text-gray-400">
                    {t("branchDetail.notFound")}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-10">
                <Link href="/branches" aria-label={t("branchDetail.backToNetwork")} className="inline-flex items-center text-brand-500 hover:text-brand-600 transition-colors mb-6 font-bold group">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                </Link>
                <PageBreadcrumb
                    pageTitle={branch.name}
                    subtitle={t("branchDetail.subtitle")}
                    items={[{ label: t("branchesPage.title"), href: "/branches" }]}
                    actions={
                        isSuperAdmin ? (
                            <Button
                                onClick={() => setDeleteModalOpen(true)}
                                className="!bg-red-600 !text-white hover:!bg-red-700 shrink-0"
                                startIcon={<Trash2 size={16} />}
                            >
                                {t("branchDetail.deleteBranch")}
                            </Button>
                        ) : undefined
                    }
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Branch Info Card */}
                <div className="lg:col-span-1 space-y-8">
                    <ComponentCard
                        title={t("branchDetail.branchProfile")}
                        className="!rounded-2xl !bg-white/80 backdrop-blur-xl border-gray-100/30 shadow-2xl shadow-gray-200/20 overflow-hidden"
                        headerAction={
                            <Link
                                href={`/branch/${id}/branch/info`}
                                className="inline-flex items-center justify-center font-medium gap-2 rounded-lg transition px-4 py-3 text-sm bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600"
                            >
                                <Pencil size={16} />
                                {t("branchDetail.editBranchProfile")}
                            </Link>
                        }
                    >
                        <div className="space-y-8 relative">
                            <div className="absolute top-0 right-0">
                                <span className="flex h-3 w-3 rounded-full bg-success animate-pulse"></span>
                            </div>
                            <BranchCoverImageField
                                variant="card"
                                coverImageKey={branch.coverImageKey}
                                canEdit={false}
                            />

                            <div className="text-center">
                                <div className="mb-2">
                                    <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{branch.name}</h3>
                                </div>
                                <span className={`inline-flex rounded-full py-1.5 px-5 text-[10px] font-black uppercase tracking-[0.2em] ${branch.isActive !== false ? 'bg-success/10 text-success border border-success/20' : 'bg-gray-200 text-gray-500 border border-gray-300'}`}>
                                    {branch.isActive !== false ? t("branchDetail.active") : t("branchDetail.inactive")}
                                </span>
                            </div>

                            <div className="space-y-6 pt-8 border-t border-gray-50 dark:border-gray-800">
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 rounded-xl bg-gray-50/50 dark:bg-gray-800 text-gray-400">
                                        <MapPin size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 mb-1 leading-none uppercase tracking-widest font-black">{t("branchDetail.officialAddress")}</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{branch.address}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 rounded-xl bg-gray-50/50 dark:bg-gray-800 text-gray-400">
                                        <Phone size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 mb-1 leading-none uppercase tracking-widest font-black">{t("branchDetail.primaryPhone")}</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{branch.phone || '+1 234 567 890'}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 rounded-xl bg-gray-50/50 dark:bg-gray-800 text-gray-400">
                                        <MapPin size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] text-gray-400 mb-1 leading-none uppercase tracking-widest font-black">{t("branchDetail.googleMaps")}</p>
                                        {branch.mapsUrl ? (
                                            <a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-500 hover:underline font-medium">{t("branchDetail.viewLocation")}</a>
                                        ) : (
                                            <p className="text-sm text-gray-400 font-medium italic">{t("branchDetail.noLocationSet")}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>



                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 p-6 rounded-xl border border-gray-100/50 dark:border-gray-800 text-center shadow-lg shadow-gray-200/10">
                            <p className="text-3xl font-black mb-1 tracking-tighter text-brand-500">24</p>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">{t("branchDetail.dailyBookings")}</p>
                        </div>
                        <div className="bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 p-6 rounded-xl border border-gray-100/50 dark:border-gray-800 text-center shadow-lg shadow-gray-200/10">
                            <p className="text-3xl font-black mb-1 tracking-tighter text-orange-500">12</p>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">{t("branchDetail.barbers")}</p>
                        </div>
                    </div>
                </div>

                {/* Branch Content */}
                <div className="lg:col-span-2 space-y-8">
                    <ComponentCard
                        title={t("branchDetail.branchAdministrators")}
                        className="!rounded-2xl !bg-white/80 backdrop-blur-xl border-gray-100/30 shadow-2xl shadow-gray-200/20"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <p className="text-sm text-gray-500">
                                {admins.length === 0 ? t("branchDetail.noAdminsAssigned") : t("branchDetail.adminsManaging", { count: admins.length })}
                            </p>
                            <Button
                                onClick={openModal}
                                startIcon={<UserPlus size={16} />}
                                disabled={unassignedAdmins.length === 0}
                                size="sm"
                            >
                                {t("branchDetail.assignAdmin")}
                            </Button>
                        </div>

                        {admins.length === 0 ? (
                            <div className="py-16 text-center border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/30">
                                <div className="p-4 bg-white rounded-2xl inline-block mb-4 shadow-lg shadow-gray-100">
                                    <Users size={32} className="text-gray-300" />
                                </div>
                                <h4 className="font-bold text-gray-700 mb-1">{t("branchDetail.noAdministrators")}</h4>
                                <p className="text-sm text-gray-400 mb-4">{t("branchDetail.branchNeedsManager")}</p>
                                {unassignedAdmins.length > 0 && (
                                    <Button onClick={openModal} startIcon={<UserPlus size={16} />} size="sm">
                                        {t("branchDetail.assignFirstAdmin")}
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {admins.map((admin) => (
                                    <div
                                        key={admin.id}
                                        className="flex items-center justify-between p-5 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl border border-gray-100/50 dark:border-gray-800 group hover:bg-brand-50/30 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center font-black text-lg shadow-inner group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                                                {admin.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white">{admin.name}</p>
                                                <p className="text-sm text-gray-500">{admin.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1.5 text-success text-xs font-bold uppercase tracking-tighter">
                                                <ShieldCheck size={14} /> {t("branchDetail.fullAccess")}
                                            </div>
                                            <button
                                                onClick={() => openUnassignModal(admin)}
                                                className="p-2 rounded-xl text-gray-400 hover:text-error hover:bg-error/10 transition-all"
                                                title={t("branchDetail.removeAdmin")}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ComponentCard>

                    <ComponentCard title={t("branchDetail.performanceIntelligence")} className="!rounded-2xl !bg-white/80 backdrop-blur-xl border-gray-100/30 shadow-2xl shadow-gray-200/20">
                        <div className="h-[300px] flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-gray-100/50 dark:border-gray-800 rounded-xl bg-gray-50/20">
                            <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl text-brand-500 shadow-xl shadow-brand-500/10">
                                <BarChart3 size={40} />
                            </div>
                            <div>
                                <h4 className="font-black text-xl tracking-tight">{t("branchDetail.dataIntegrationTitle")}</h4>
                                <p className="text-sm text-gray-400 font-medium px-12 mt-1">{t("branchDetail.dataIntegrationDesc")}</p>
                            </div>
                        </div>
                    </ComponentCard>
                </div>
            </div >

            {/* Assign Admin Modal */}
            < Modal isOpen={isOpen} onClose={closeModal} className="max-w-[500px] p-8 !rounded-xl" >
                <div className="text-center mb-8">
                    <div className="h-16 w-16 bg-brand-50 text-brand-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <UserPlus size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                        {t("branchDetail.assignAdministrator")}
                    </h3>
                    <p className="text-sm text-gray-500 mt-2">{t("branchDetail.assignAdminPrompt", { branch: branch.name })}</p>
                </div>

                {
                    unassignedAdmins.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                            <p className="font-medium">{t("branchDetail.noUnassignedAdmins")}</p>
                            <p className="text-sm mt-1">{t("branchDetail.createAdminFirst")}</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                                {unassignedAdmins.map((admin) => (
                                    <button
                                        key={admin.id}
                                        onClick={() => setSelectedAdminId(admin.id)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${selectedAdminId === admin.id
                                            ? "border-brand-500 bg-brand-50/50"
                                            : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                                            }`}
                                    >
                                        <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${selectedAdminId === admin.id
                                            ? "bg-brand-500 text-white"
                                            : "bg-gray-100 text-gray-500"
                                            }`}>
                                            {admin.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{admin.name}</p>
                                            <p className="text-sm text-gray-500">{admin.email}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-4 mt-8">
                                <Button variant="outline" className="w-full" onClick={closeModal}>
                                    {t("branchDetail.cancel")}
                                </Button>
                                <Button
                                    className="w-full"
                                    onClick={handleAssignAdmin}
                                    loading={assignAdminMutation.isPending}
                                    disabled={!selectedAdminId}
                                >
                                    {t("branchDetail.assignToBranch")}
                                </Button>
                            </div>
                        </>
                    )
                }
            </Modal >

            {/* Unassign Confirmation Modal */}
            <Modal isOpen={unassignModalOpen} onClose={closeUnassignModal} className="max-w-[420px] p-8 !rounded-xl" >
                <div className="text-center">
                    <div className="h-16 w-16 bg-error/10 text-error rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <AlertTriangle size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                        {t("branchDetail.removeAdministrator")}
                    </h3>
                    <p className="text-sm text-gray-500 mb-8">
                        {t("branchDetail.removeAdminConfirm", { admin: adminToUnassign?.name || "", branch: branch.name })}
                        <br />
                        <span className="text-gray-400">{t("branchDetail.removeAdminHint")}</span>
                    </p>

                    <div className="flex gap-4">
                        <Button variant="outline" className="w-full" onClick={closeUnassignModal}>
                            {t("branchDetail.cancel")}
                        </Button>
                        <Button
                            className="w-full !bg-error hover:!bg-error/90"
                            onClick={handleUnassignAdmin}
                            loading={assignAdminMutation.isPending}
                        >
                            {t("branchDetail.removeAdminAction")}
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Branch Confirmation Modal */}
            <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} className="max-w-[420px] p-8 !rounded-xl" >
                <div className="text-center">
                    <div className="h-16 w-16 bg-error/10 text-error rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <AlertTriangle size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                        {t("branchDetail.deleteBranchTitle")}
                    </h3>
                    <p className="text-sm text-gray-500 mb-8">
                        {t("branchDetail.deleteBranchConfirm")}
                    </p>

                    <div className="flex gap-4">
                        <Button variant="outline" className="w-full" onClick={() => setDeleteModalOpen(false)}>
                            {t("branchDetail.no")}
                        </Button>
                        <Button
                            className="w-full !bg-error hover:!bg-error/90"
                            onClick={handleDeleteBranch}
                            loading={deleteBranchMutation.isPending}
                        >
                            {t("branchDetail.yes")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
