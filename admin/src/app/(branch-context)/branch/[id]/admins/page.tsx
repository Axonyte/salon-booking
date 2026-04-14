"use client";
import React, { useState } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useParams } from "next/navigation";
import { useBranch } from "@/hooks/useBranches";
import { useBranchAdmins, useCreateBranchAdmin, useUpdateBranchAdmin } from "@/hooks/api/useUserQueries";
import { useBranches } from "@/hooks/api/useBranchQueries";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import { TrashBinIcon, PlusIcon, PencilIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import { User } from "@/services/auth.service";
import { useI18n } from "@/i18n/I18nProvider";

const AdminsPage = () => {
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";

    const { data: admins, isLoading: adminsLoading } = useBranchAdmins();
    const { data: branches, isLoading: branchesLoading } = useBranches();
    const createAdminMutation = useCreateBranchAdmin();
    const updateAdminMutation = useUpdateBranchAdmin();
    const { t } = useI18n();

    const { isOpen, openModal, closeModal } = useModal();
    const [selectedAdmin, setSelectedAdmin] = useState<any | null>(null);

    const handleAssign = (adminId: string, branchId: string | null) => {
        updateAdminMutation.mutate({ id: adminId, data: { branchId } });
    };

    const getBranchName = (branchId?: string | null) => {
        if (!branchId) return "Unassigned";
        return branches?.find((b: any) => b.id === branchId)?.name || "Unknown Branch";
    };

    if (adminsLoading || branchesLoading) return <div className="p-8">{t("branchAdminsManagement.loading")}</div>;

    return (
        <div className="w-full space-y-6">
            <PageBreadcrumb
                pageTitle={t("branchAdminsManagement.title")}
                subtitle={t("branchAdminsManagement.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
            />

            <div className="flex justify-end mb-6">
                <Button variant="primary" onClick={() => { setSelectedAdmin(null); openModal(); }}>
                    <PlusIcon className="w-5 h-5 mr-2" />
                    {t("branchAdminsManagement.createAdmin")}
                </Button>
            </div>

            <ComponentCard title={t("branchAdminsManagement.cardTitle")}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800">
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 min-w-[200px]">{t("branchAdminsManagement.colName")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 min-w-[200px]">{t("branchAdminsManagement.colEmail")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 min-w-[150px]">{t("branchAdminsManagement.colAssignedBranch")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 min-w-[100px]">{t("branchAdminsManagement.colStatus")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 text-right min-w-[100px]">{t("branchAdminsManagement.colActions")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {admins?.map((admin) => (
                                <tr key={admin.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-4 py-4 text-gray-900 dark:text-gray-100 font-medium">
                                        {admin.name}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400 text-sm">
                                        {admin.email}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400 text-sm italic">
                                        {getBranchName(admin.branchId)}
                                    </td>
                                    <td className="px-4 py-4">
                                        <Badge color="success">{t("branchAdminsManagement.active")}</Badge>
                                    </td>
                                    <td className="px-4 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                className="p-2 text-gray-400 hover:text-brand-500 transition-colors"
                                                onClick={() => { setSelectedAdmin(admin); openModal(); }}
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                            <button className="p-2 text-gray-400 hover:text-error-500 transition-colors">
                                                <TrashBinIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </ComponentCard>

            {isOpen && (
                <Modal isOpen={isOpen} onClose={closeModal} className="max-w-lg">
                    <div className="p-6 space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                            {selectedAdmin ? t("branchAdminsManagement.editAdmin") : t("branchAdminsManagement.addAdmin")}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400">
                            {t("branchAdminsManagement.modalDesc", { count: branches?.length ?? 0 })}
                        </p>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">{t("branchAdminsManagement.assignBranch")}</label>
                            <select className="w-full p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700">
                                <option value="">{t("branchAdminsManagement.selectBranch")}</option>
                                {branches?.map(branch => (
                                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button variant="outline" onClick={closeModal}>{t("branchAdminsManagement.cancel")}</Button>
                            <Button variant="primary">{t("branchAdminsManagement.saveAdmin")}</Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminsPage;
