"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Branch } from "@/services/branch.service";
import { useBranches } from "@/hooks/useBranches";
import { useAdmins, useCreateAdmin, useUpdateAdmin, useDeleteAdmin } from "@/hooks/useAdmins";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import toast from "react-hot-toast";
import { Edit, Trash2, User as UserIcon, Mail, MapPin, ShieldCheck, Plus, CheckCircle, XCircle, Search } from "lucide-react";
import { User, AdminRole } from "@/services/user.service";
import { useI18n } from "@/i18n/I18nProvider";

export default function BranchAdminsPage() {
    const { t } = useI18n();
    const { data: admins = [], isLoading: isAdminLoading } = useAdmins();
    const { data: branches = [], isLoading: isBranchesLoading } = useBranches();

    const createAdminMutation = useCreateAdmin();
    const updateAdminMutation = useUpdateAdmin();
    const deleteAdminMutation = useDeleteAdmin();

    const { isOpen: isCreateOpen, openModal: openCreateModal, closeModal: closeCreateModal } = useModal();
    const { isOpen: isEditOpen, openModal: openEditModal, closeModal: closeEditModal } = useModal();
    const { isOpen: isDeleteOpen, openModal: openDeleteModal, closeModal: closeDeleteModal } = useModal();

    // Form state
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<AdminRole>(AdminRole.BRANCH_ADMIN);
    const [branchId, setBranchId] = useState("");
    const [selectedAdmin, setSelectedAdmin] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const isLoading = isAdminLoading || isBranchesLoading;

    // Reset form fields
    const resetForm = () => {
        setName("");
        setEmail("");
        setPassword("");
        setRole(AdminRole.BRANCH_ADMIN);
        setBranchId("");
        setSelectedAdmin(null);
    };

    // Handlers
    const handleOpenCreate = () => {
        resetForm();
        openCreateModal();
    };

    const handleOpenEdit = (admin: User) => {
        setSelectedAdmin(admin);
        setName(admin.name);
        setEmail(admin.email);
        setPassword(""); // Don't show password
        setRole(admin.role || "BRANCH_ADMIN");
        setBranchId(admin.branchId || "");
        openEditModal();
    };

    const handleOpenDelete = (admin: User) => {
        setSelectedAdmin(admin);
        openDeleteModal();
    };

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) {
            toast.error("Please fill in basic fields");
            return;
        }

        if (role === "BRANCH_ADMIN" && !branchId) {
            toast.error("Assigning a branch is mandatory for Branch Admins");
            return;
        }

        try {
            await createAdminMutation.mutateAsync({ 
                name, 
                email, 
                password, 
                role,
                branchId: role === "BRANCH_ADMIN" ? branchId : undefined 
            });
            closeCreateModal();
            resetForm();
        } catch (error: any) {
            // Error handled in hook
        }
    };

    const handleUpdateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAdmin) return;

        if (role === "BRANCH_ADMIN" && !branchId) {
            toast.error("Assigning a branch is mandatory for Branch Admins");
            return;
        }

        const updateData: any = { 
            name, 
            email, 
            role,
            branchId: role === "BRANCH_ADMIN" ? (branchId || null) : null 
        };
        if (password) updateData.password = password;

        try {
            await updateAdminMutation.mutateAsync({ 
                id: selectedAdmin.id, 
                role: selectedAdmin.role,
                data: updateData 
            });
            closeEditModal();
            resetForm();
        } catch (error: any) {
            // Error handled in hook
        }
    };

    const handleDeleteAdmin = async () => {
        if (!selectedAdmin) return;
        try {
            await deleteAdminMutation.mutateAsync(selectedAdmin.id);
            closeDeleteModal();
            setSelectedAdmin(null);
            toast.success("Admin deleted successfully");
        } catch (error: any) {
            // Error handled in hook
        }
    };

    const getBranchName = (bid?: string | null) => {
        if (!bid) return "Not Assigned";
        const branch = branches.find((b: Branch) => b.id === bid);
        return branch ? branch.name : "Unknown Branch";
    };

    // Filter branches that don't have an admin yet
    const occupiedBranchIds = new Set(admins.map((a) => a.branchId).filter(Boolean));
    const availableBranches = branches.filter((b) => !occupiedBranchIds.has(b.id));
    const availableBranchesForEdit = branches.filter(
        (b) => !occupiedBranchIds.has(b.id) || b.id === selectedAdmin?.branchId
    );

    const filteredAdmins = React.useMemo(() => {
        return (admins || []).filter(admin =>
            admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            admin.email?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [admins, searchTerm]);

    return (
        <div className="w-full space-y-6">
            <PageBreadcrumb pageTitle={t("branchAdminsPage.title")} />
            <div className="mb-8 mt-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <ShieldCheck size={28} className="text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                <UserIcon size={14} />
                                {searchTerm ? (
                                    <span>{t("branchAdminsPage.countResults", { count: filteredAdmins.length, suffix: filteredAdmins.length !== 1 ? 's' : '', term: searchTerm })}</span>
                                ) : (
                                    <span>{t("branchAdminsPage.countAdmins", { count: admins.length, suffix: admins.length !== 1 ? 's' : '' })}</span>
                                )}
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={handleOpenCreate}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-purple-500/20 !py-3 !px-5 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {t("branchAdminsPage.createAdmin")}
                    </Button>
                </div>
            </div>

            {/* Search Section */}
            <div className="mb-6 max-w-md">
                <div className="relative group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 transition-colors" size={18} />
                    <Input
                        placeholder={t("branchAdminsPage.searchPlaceholder")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-11 pr-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-purple-500/10"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <XCircle size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="max-w-full overflow-x-auto text-start">
                    <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
                        <thead className="border-gray-100 dark:border-gray-800 border-y">
                            <tr>
                                <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[220px]">{t("branchAdminsPage.colAdminDetails")}</th>
                                <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[120px]">{t("branchAdminsPage.colRole")}</th>
                                <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[150px]">{t("branchAdminsPage.colAssignedBranch")}</th>
                                <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[150px]">{t("branchAdminsPage.colEmailAddress")}</th>
                                <th className="py-4 px-4 font-bold text-gray-400 text-end text-xs uppercase tracking-wider min-w-[100px]">{t("branchAdminsPage.colActions")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500"></div>
                                            <p className="text-sm text-gray-500 font-medium">{t("branchAdminsPage.loadingAdmins")}</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : !filteredAdmins || filteredAdmins.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="h-16 w-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-2">
                                                <Search size={32} className="text-gray-300" />
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">
                                                {searchTerm ? t("branchAdminsPage.noResults") : t("branchAdminsPage.noAdmins")}
                                            </h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                                                {searchTerm ? t("branchAdminsPage.noResultsDesc", { term: searchTerm }) : t("branchAdminsPage.noAdminsDesc")}
                                            </p>
                                            {searchTerm && (
                                                <Button variant="outline" size="sm" className="mt-4" onClick={() => setSearchTerm("")}>
                                                    {t("branchAdminsPage.clearSearch")}
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredAdmins.map((admin) => (
                                    <tr key={admin.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-100 dark:border-purple-500/20">
                                                    <UserIcon size={20} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-gray-900 dark:text-white leading-tight">{admin.name}</span>
                                                    <span className="text-[10px] uppercase font-bold text-gray-400 mt-0.5 tracking-wider font-mono">ID: {admin.id.slice(-6).toUpperCase()}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                admin.role === 'SUPER_ADMIN' 
                                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' 
                                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                                            }`}>
                                                {admin.role === 'SUPER_ADMIN' ? t("branchAdminsPage.superAdmin") : t("branchAdminsPage.branchAdmin")}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            {admin.role === 'SUPER_ADMIN' ? (
                                                <span className="text-gray-400 italic text-xs">{t("branchAdminsPage.allBranches")}</span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold ring-1 ring-indigo-500/10">
                                                    <MapPin size={12} /> {getBranchName(admin.branchId)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            <div className="flex items-center gap-2">
                                                <Mail size={14} className="text-gray-400" />
                                                {admin.email}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-end">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() => handleOpenEdit(admin)}
                                                    className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-500 hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-500/10 dark:hover:text-purple-400 transition-all border border-gray-100 dark:border-gray-700/50"
                                                    title="Edit Admin"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenDelete(admin)}
                                                    className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-all border border-gray-100 dark:border-gray-700/50"
                                                    title="Delete Admin"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Modal */}
            <Modal isOpen={isCreateOpen} onClose={closeCreateModal} className="max-w-[500px] !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        {t("branchAdminsPage.createModalTitle")}
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">{t("branchAdminsPage.createModalDesc")}</p>
                </div>

                <form onSubmit={handleCreateAdmin} className="p-6 space-y-5">
                    <div className="space-y-4">
                        <div>
                            <Label>{t("branchAdminsPage.adminName")}</Label>
                            <Input
                                placeholder="e.g. John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.emailAddress")}</Label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.password")}</Label>
                            <Input
                                type="password"
                                placeholder={t("branchAdminsPage.passwordPlaceholder")}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.adminRole")}</Label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as AdminRole)}
                                className="h-11 w-full rounded-lg border border-gray-200 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all dark:border-gray-700"
                            >
                                <option value="BRANCH_ADMIN">{t("branchAdminsPage.branchAdmin")}</option>
                                <option value="SUPER_ADMIN">{t("branchAdminsPage.superAdmin")}</option>
                            </select>
                        </div>
                        {role === "BRANCH_ADMIN" && (
                            <div>
                                <Label>{t("branchAdminsPage.assignBranch")}</Label>
                                <select
                                    value={branchId}
                                    onChange={(e) => setBranchId(e.target.value)}
                                    className="h-11 w-full rounded-lg border border-gray-200 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all dark:border-gray-700"
                                    required
                                >
                                    <option value="">{t("branchAdminsPage.selectBranchOption")}</option>
                                    {availableBranches.map((branch: Branch) => (
                                        <option key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={closeCreateModal}
                                type="button"
                                disabled={createAdminMutation.isPending}
                            >
                                {t("branchAdminsPage.cancel")}
                            </Button>
                            <Button className="w-full !bg-purple-600 hover:!bg-purple-700" type="submit" loading={createAdminMutation.isPending}>
                                {t("branchAdminsPage.createAdminAction")}
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={isEditOpen} onClose={closeEditModal} className="max-w-[500px] !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Edit size={20} />
                        </div>
                        {t("branchAdminsPage.editModalTitle")}
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">{t("branchAdminsPage.editModalDescUpdate", { name: selectedAdmin?.name ?? "" })}</p>
                </div>

                <form onSubmit={handleUpdateAdmin} className="p-6 space-y-5">
                    <div className="space-y-4">
                        <div>
                            <Label>{t("branchAdminsPage.adminName")}</Label>
                            <Input
                                placeholder="Admin Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.emailAddress")}</Label>
                            <Input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.passwordEditHint")}</Label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>{t("branchAdminsPage.adminRole")}</Label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as AdminRole)}
                                className="h-11 w-full rounded-lg border border-gray-200 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all dark:border-gray-700"
                            >
                                <option value="BRANCH_ADMIN">{t("branchAdminsPage.branchAdmin")}</option>
                                <option value="SUPER_ADMIN">{t("branchAdminsPage.superAdmin")}</option>
                            </select>
                        </div>
                        {role === "BRANCH_ADMIN" && (
                            <div>
                                <Label>{t("branchAdminsPage.assignBranch")}</Label>
                                <select
                                    value={branchId}
                                    onChange={(e) => setBranchId(e.target.value)}
                                    className="h-11 w-full rounded-lg border border-gray-200 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all dark:border-gray-700"
                                    required
                                >
                                    <option value="">{t("branchAdminsPage.selectBranchOption")}</option>
                                    {availableBranchesForEdit.map((branch: Branch) => (
                                        <option key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={closeEditModal}
                                type="button"
                                disabled={updateAdminMutation.isPending}
                            >
                                {t("branchAdminsPage.cancel")}
                            </Button>
                            <Button className="w-full !bg-purple-600 hover:!bg-purple-700" type="submit" loading={updateAdminMutation.isPending}>
                                {t("branchAdminsPage.saveChanges")}
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={isDeleteOpen} onClose={closeDeleteModal} className="max-w-[400px] !p-0 overflow-hidden">
                <div className="text-center p-8">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10 mb-6 border-4 border-white dark:border-gray-900 shadow-xl overflow-hidden animate-pulse">
                        <Trash2 className="h-10 w-10 text-red-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {t("branchAdminsPage.deleteModalTitle")}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
                        {t("branchAdminsPage.deleteModalDesc", { name: selectedAdmin?.name ?? "" })}
                    </p>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={closeDeleteModal}
                            disabled={deleteAdminMutation.isPending}
                        >
                            {t("branchAdminsPage.cancel")}
                        </Button>
                        <Button
                            className="w-full !bg-red-600 hover:!bg-red-700 !text-white"
                            onClick={handleDeleteAdmin}
                            loading={deleteAdminMutation.isPending}
                        >
                            {t("branchAdminsPage.deleteNow")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
