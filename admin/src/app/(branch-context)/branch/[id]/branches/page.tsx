"use client";
import React, { useState } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useParams } from "next/navigation";
import { useBranch } from "@/hooks/useBranches";
import { useBranches, useUpdateBranch, useDeleteBranch } from "@/hooks/api/useBranchQueries";
import { Branch } from "@/services/branch.service";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import { TrashBinIcon, PlusIcon, PencilIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import { useI18n } from "@/i18n/I18nProvider";

const BranchesPage = () => {
    const { t } = useI18n();
    const params = useParams();
    const branchId = params?.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";

    const { data: branches, isLoading } = useBranches();
    const updateBranchMutation = useUpdateBranch();
    const deleteBranchMutation = useDeleteBranch();
    const { isOpen, openModal, closeModal } = useModal();
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

    const handleToggleStatus = (branch: Branch) => {
        updateBranchMutation.mutate({
            id: branch.id,
            data: { isActive: !branch.isActive }
        });
    };

    if (isLoading) return <div className="p-8">{t("branchBranchesPage.loading")}</div>;

    return (
        <div className="w-full space-y-6">
            <PageBreadcrumb
                pageTitle={t("branchBranchesPage.title")}
                subtitle={t("branchBranchesPage.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
            />

            <div className="flex justify-end mb-6">
                <Button variant="primary" onClick={() => { setSelectedBranch(null); openModal(); }}>
                    <PlusIcon className="w-5 h-5 mr-2" />
                    {t("branchBranchesPage.createNewBranch")}
                </Button>
            </div>

            <ComponentCard title={t("branchBranchesPage.cardTitle")}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800">
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400">{t("branchBranchesPage.colBranchName")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400">{t("branchBranchesPage.colLocation")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400">{t("branchBranchesPage.colContact")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400">{t("branchBranchesPage.colStatus")}</th>
                                <th className="px-4 py-4 font-medium text-gray-500 dark:text-gray-400 text-right">{t("branchBranchesPage.colActions")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {branches?.map((branch) => (
                                <tr key={branch.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-4 py-4 text-gray-900 dark:text-gray-100 font-medium">
                                        {branch.name}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400 text-sm">
                                        {branch.address}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400 text-sm">
                                        {branch.phone}
                                    </td>
                                    <td className="px-4 py-4">
                                        <button onClick={() => handleToggleStatus(branch)}>
                                            <Badge color={branch.isActive ? "success" : "error"}>
                                                {branch.isActive ? t("branchBranchesPage.active") : t("branchBranchesPage.inactive")}
                                            </Badge>
                                        </button>
                                    </td>
                                    <td className="px-4 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                className="p-2 text-gray-400 hover:text-brand-500 transition-colors"
                                                onClick={() => { setSelectedBranch(branch); openModal(); }}
                                            >
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                            <button
                                                className="p-2 text-gray-400 hover:text-error-500 transition-colors"
                                                onClick={() => {
                                                    if (window.confirm(t("branchBranchesPage.deleteConfirm"))) {
                                                        deleteBranchMutation.mutate(branch.id);
                                                    }
                                                }}
                                            >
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

            {/* Modal for Create/Edit would go here */}
            {isOpen && (
                <Modal isOpen={isOpen} onClose={closeModal} className="max-w-lg">
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                            {selectedBranch ? t("branchBranchesPage.editBranch") : t("branchBranchesPage.addNewBranch")}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                            {t("branchBranchesPage.updateFormNote", { action: selectedBranch ? t("branchBranchesPage.update") : t("branchBranchesPage.creation") })}
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                            <Button variant="outline" onClick={closeModal}>{t("branchBranchesPage.cancel")}</Button>
                            <Button variant="primary">{t("branchBranchesPage.saveChanges")}</Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BranchesPage;
