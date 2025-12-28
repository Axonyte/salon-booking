"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowRight, Plus, ExternalLink } from "lucide-react";
import { useBranches, useCreateBranch } from "@/hooks/useBranches";
import toast from "react-hot-toast";
import { branchService } from "@/services/branch.service";


export default function BranchesPage() {
    const { data: branches = [], isLoading } = useBranches();
    const createBranchMutation = useCreateBranch();
    const { isOpen, openModal, closeModal } = useModal();

    // Form state
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    const handleCreateBranch = async (e: React.FormEvent) => {
        e.preventDefault();

        await createBranchMutation.mutateAsync({ name, address, phone, email });
        closeModal();
        resetForm();
    };

    const resetForm = () => {
        setName("");
        setAddress("");
        setPhone("");
        setEmail("");
    };

    const handleConnectToDashboard = async (e: React.MouseEvent, branchId: string) => {
        e.preventDefault();
        e.stopPropagation();

        const toastId = toast.loading("Connecting to branch dashboard...");
        try {
            const { url } = await branchService.getBranchAccessUrl(branchId);
            const width = 1200;
            const height = 800;
            const left = (window.screen.width - width) / 2;
            const top = (window.screen.height - height) / 2;
            window.open(url, `BranchAdminPanel_${branchId}`, `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`);
            toast.success("Connection established!", { id: toastId });
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to connect to dashboard", { id: toastId });
        }
    };


    return (
        <div className="p-4 md:p-6 2xl:p-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
                <div>
                    <PageBreadcrumb pageTitle="Branches" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 -mt-4 font-medium italic">
                        Manage your salon empire from a single dashboard.
                    </p>
                </div>
                <Button onClick={openModal} startIcon={<Plus size={18} />} className="shadow-lg shadow-brand-500/20">
                    New Branch
                </Button>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            ) : branches.length === 0 ? (
                <div className="text-center py-32 bg-white/50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-xl shadow-gray-200/20 dark:shadow-none">
                        <MapPin size={48} className="text-gray-300 dark:text-gray-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Branches Yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                        Create your first branch to start managing your salon network.
                    </p>
                    <Button onClick={openModal} startIcon={<Plus size={18} />}>
                        Create First Branch
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {branches.map((branch) => (
                        <Link
                            key={branch.id || (branch as any)._id}
                            href={`/branches/${branch.id || (branch as any)._id}`}
                            className="group relative overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 hover:-translate-y-1"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>

                            <div className="relative">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="h-14 w-14 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500 shadow-inner">
                                        <MapPin size={24} />
                                    </div>
                                    <span className="inline-flex rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success uppercase tracking-wider">
                                        Active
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
                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                        <Mail size={16} className="flex-shrink-0" />
                                        <span className="truncate">{branch.email}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <button
                                        onClick={(e) => handleConnectToDashboard(e, branch.id || (branch as any)._id)}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
                                    >
                                        <ExternalLink size={14} />
                                        Connect
                                    </button>
                                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-400 group-hover:text-brand-500 transition-colors">
                                        <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Details</span>
                                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>

                            </div>
                        </Link>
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
                            Create New Branch
                        </h4>
                    </div>
                    <p className="mb-6 text-sm text-gray-500">
                        Add a new branch location to your salon network.
                    </p>

                    <form onSubmit={handleCreateBranch} className="space-y-5">
                        <div>
                            <Label>Branch Name</Label>
                            <Input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Downtown Branch"
                                required
                            />
                        </div>

                        <div>
                            <Label>Address</Label>
                            <Input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Full address"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Phone</Label>
                                <Input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 234 567 890"
                                    required
                                />
                            </div>

                            <div>
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="branch@salon.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-8">
                            <Button type="button" variant="outline" className="w-full" onClick={closeModal} disabled={createBranchMutation.isPending}>
                                Cancel
                            </Button>
                            <Button type="submit" className="w-full" disabled={createBranchMutation.isPending}>
                                {createBranchMutation.isPending ? "Creating..." : "Create Branch"}
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
}
