"use client";
import React, { useState } from "react";
import ComponentCard from "@/components/common/ComponentCard";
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
import { Edit, Trash2 } from "lucide-react";
import { User } from "@/services/user.service";

export default function BranchAdminsPage() {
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
    const [branchId, setBranchId] = useState("");
    const [selectedAdmin, setSelectedAdmin] = useState<User | null>(null);

    const isLoading = isAdminLoading || isBranchesLoading;

    // Reset form fields
    const resetForm = () => {
        setName("");
        setEmail("");
        setPassword("");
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

        try {
            await createAdminMutation.mutateAsync({ name, email, password, branchId: branchId || undefined });
            closeCreateModal();
            resetForm();
        } catch (error: any) {
            // Error handled in hook
        }
    };

    const handleUpdateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAdmin) return;

        const updateData: any = { name, email, branchId: branchId || null };
        if (password) updateData.password = password;

        try {
            await updateAdminMutation.mutateAsync({ id: selectedAdmin.id, data: updateData });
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

    return (
        <div className="p-4 md:p-6 2xl:p-10">
            <div className="flex items-center justify-between mb-6">
                <PageBreadcrumb pageTitle="Branch Admins" />
                <Button size="sm" onClick={handleOpenCreate}>
                    Create Admin
                </Button>
            </div>

            <div className="flex flex-col gap-10">
                <ComponentCard title="All Branch Admins">
                    <div className="max-w-full overflow-x-auto">
                        <table className="w-full table-auto">
                            <thead>
                                <tr className="bg-gray-2 text-left dark:bg-meta-4">
                                    <th className="min-w-[220px] py-4 px-4 font-medium text-black dark:text-white xl:pl-11">
                                        Admin Name
                                    </th>
                                    <th className="min-w-[150px] py-4 px-4 font-medium text-black dark:text-white">
                                        Assigned Branch
                                    </th>
                                    <th className="min-w-[120px] py-4 px-4 font-medium text-black dark:text-white">
                                        Email
                                    </th>
                                    <th className="py-4 px-4 font-medium text-black dark:text-white">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={4} className="text-center py-10">
                                            <div className="flex justify-center">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : !admins || admins.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="text-center py-5">
                                            No branch admins found.
                                        </td>
                                    </tr>
                                ) : (
                                    admins.map((admin) => (
                                        <tr key={admin.id}>
                                            <td className="border-b border-[#eee] py-5 px-4 pl-9 dark:border-strokedark xl:pl-11">
                                                <h5 className="font-medium text-black dark:text-white">
                                                    {admin.name}
                                                </h5>
                                            </td>
                                            <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                                                <p className="text-black dark:text-white">
                                                    {getBranchName(admin.branchId)}
                                                </p>
                                            </td>
                                            <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                                                <p className="text-black dark:text-white">
                                                    {admin.email}
                                                </p>
                                            </td>
                                            <td className="border-b border-[#eee] py-5 px-4 dark:border-strokedark">
                                                <div className="flex items-center space-x-3.5">
                                                    <button onClick={() => handleOpenEdit(admin)} className="hover:text-primary">
                                                        <Edit size={18} />
                                                    </button>
                                                    <button onClick={() => handleOpenDelete(admin)} className="hover:text-red-500">
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </ComponentCard>
            </div>

            {/* Create Modal */}
            <Modal isOpen={isCreateOpen} onClose={closeCreateModal} className="max-w-[500px] p-6">
                <div className="mb-6 text-center">
                    <h3 className="text-xl font-bold text-black dark:text-white">
                        Create New Branch Admin
                    </h3>
                    <p className="text-sm">Create an account for a salon branch administrator.</p>
                </div>
                <form onSubmit={handleCreateAdmin}>
                    <div className="space-y-4">
                        <div>
                            <Label>Admin Name</Label>
                            <Input
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Email</Label>
                            <Input
                                type="email"
                                placeholder="admin@salon.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Password</Label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Assign to Branch (Optional)</Label>
                            <select
                                value={branchId}
                                onChange={(e) => setBranchId(e.target.value)}
                                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            >
                                <option value="">Select a branch</option>
                                {availableBranches.map((branch: Branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-4 pt-4">
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={closeCreateModal}
                                type="button"
                                disabled={createAdminMutation.isPending}
                            >
                                Cancel
                            </Button>
                            <Button className="w-full" type="submit" loading={createAdminMutation.isPending}>
                                Create Admin
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={isEditOpen} onClose={closeEditModal} className="max-w-[500px] p-6">
                <div className="mb-6 text-center">
                    <h3 className="text-xl font-bold text-black dark:text-white">
                        Edit Branch Admin
                    </h3>
                </div>
                <form onSubmit={handleUpdateAdmin}>
                    <div className="space-y-4">
                        <div>
                            <Label>Admin Name</Label>
                            <Input
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Email</Label>
                            <Input
                                type="email"
                                placeholder="admin@salon.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Password (Leave blank to keep current)</Label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>Assign to Branch</Label>
                            <select
                                value={branchId}
                                onChange={(e) => setBranchId(e.target.value)}
                                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            >
                                <option value="">Select a branch</option>
                                {availableBranchesForEdit.map((branch: Branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-4 pt-4">
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={closeEditModal}
                                type="button"
                                disabled={updateAdminMutation.isPending}
                            >
                                Cancel
                            </Button>
                            <Button className="w-full" type="submit" loading={updateAdminMutation.isPending}>
                                Save Changes
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={isDeleteOpen} onClose={closeDeleteModal} className="max-w-[400px] p-6">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
                        <Trash2 className="h-8 w-8 text-red-600" />
                    </div>
                    <h3 className="text-xl font-bold text-black dark:text-white mb-2">
                        Delete Branch Admin
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Are you sure you want to delete <strong>{selectedAdmin?.name}</strong>? This action cannot be undone.
                    </p>
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={closeDeleteModal}
                            disabled={deleteAdminMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="w-full bg-red-600 hover:bg-red-700 text-white"
                            onClick={handleDeleteAdmin}
                            loading={deleteAdminMutation.isPending}
                        >
                            Delete
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
