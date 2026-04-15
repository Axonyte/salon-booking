"use client";
import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { ShieldCheck, Plus, Trash2, Settings, Shield, UserCog, Calendar, BarChart3, Building2, Scissors, AlertTriangle, MoreVertical, Crown, Mail, Check, X, Edit3, FileText, LayoutDashboard, Package, Search } from "lucide-react";
import toast from "react-hot-toast";
import { superAdminService, SuperAdmin, Permission } from "@/services/super-admin.service";
import { useI18n } from "@/i18n/I18nProvider";

const permissionConfig: Record<string, { icon: any; color: string }> = {
    dashboard: { icon: LayoutDashboard, color: "text-blue-500 bg-blue-500/10" },
    branches: { icon: Building2, color: "text-cyan-500 bg-cyan-500/10" },
    services: { icon: Scissors, color: "text-purple-500 bg-purple-500/10" },
    packages: { icon: Package, color: "text-amber-500 bg-amber-500/10" },
    super_admins: { icon: Crown, color: "text-red-500 bg-red-500/10" },
    branch_management: { icon: Settings, color: "text-slate-500 bg-slate-500/10" },
    branch_admins: { icon: UserCog, color: "text-orange-500 bg-orange-500/10" },
    bookings: { icon: Calendar, color: "text-emerald-500 bg-emerald-500/10" },
    invoices: { icon: FileText, color: "text-rose-500 bg-rose-500/10" },
    reports: { icon: BarChart3, color: "text-indigo-500 bg-indigo-500/10" },
};

export default function EmployeesPage() {
    const { t } = useI18n();
    const [admins, setAdmins] = useState<SuperAdmin[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isOpen, openModal, closeModal } = useModal();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<SuperAdmin | null>(null);
    const [hoveredAdmin, setHoveredAdmin] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Form state
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [adminsData, permissionsData] = await Promise.all([
                superAdminService.getAll(),
                superAdminService.getPermissions(),
            ]);
            setAdmins(adminsData);
            setPermissions(permissionsData);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to load data");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await superAdminService.create({ name, email, password, permissions: selectedPermissions });
            toast.success("Employee created successfully");
            closeModal();
            resetForm();
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to create admin");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAdmin) return;
        setIsSubmitting(true);
        try {
            await superAdminService.update(selectedAdmin.id, {
                name,
                permissions: selectedPermissions,
            });
            toast.success("Admin updated successfully");
            setEditModalOpen(false);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update admin");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedAdmin) return;
        setIsSubmitting(true);
        try {
            await superAdminService.delete(selectedAdmin.id);
            toast.success("Admin deleted successfully");
            setDeleteModalOpen(false);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete admin");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = (admin: SuperAdmin) => {
        setSelectedAdmin(admin);
        setName(admin.name);
        setSelectedPermissions(admin.permissions || []);
        setEditModalOpen(true);
    };

    const openDeleteModal = (admin: SuperAdmin) => {
        setSelectedAdmin(admin);
        setDeleteModalOpen(true);
    };

    const resetForm = () => {
        setName("");
        setEmail("");
        setPassword("");
        setSelectedPermissions(permissions.map(p => p.key)); // All permissions by default
    };

    const togglePermission = (key: string) => {
        setSelectedPermissions(prev =>
            prev.includes(key)
                ? prev.filter(p => p !== key)
                : [...prev, key]
        );
    };

    const selectAllPermissions = () => {
        setSelectedPermissions(permissions.map(p => p.key));
    };

    const clearAllPermissions = () => {
        setSelectedPermissions([]);
    };

    const filteredAdmins = React.useMemo(() => {
        return admins.filter(admin =>
            admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            admin.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [admins, searchTerm]);

    if (isLoading) {
        return (
            <div className="w-full space-y-6">
                <PageBreadcrumb pageTitle={t("employeesPage.title")} />
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <PageBreadcrumb pageTitle={t("employeesPage.title")} />
            {/* Discord-style Header */}
            <div className="mb-8 mt-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
                            <ShieldCheck size={28} className="text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                                {searchTerm ? (
                                    <span>Found <strong className="text-brand-500">{filteredAdmins.length}</strong> result{filteredAdmins.length !== 1 ? 's' : ''} for &quot;{searchTerm}&quot;</span>
                                ) : (
                                    <span>{t("employeesPage.countEmployees", { count: admins.length, suffix: admins.length !== 1 ? 's' : '' })}</span>
                                )}
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={() => { resetForm(); openModal(); }}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-brand-500/20 !py-3 !px-5"
                    >
                        {t("employeesPage.addEmployee")}
                    </Button>
                </div>
            </div>

            {/* Search Section */}
            <div className="mb-6 max-w-md">
                <div className="relative group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                    <Input
                        placeholder={t("employeesPage.searchPlaceholder")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-11 pr-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-brand-500/10"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            {admins.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
                        <Crown size={48} className="text-brand-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">{t("employeesPage.emptyTitle")}</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium max-w-sm mx-auto">
                        {t("employeesPage.emptyDesc")}
                    </p>
                    <Button onClick={() => { resetForm(); openModal(); }} startIcon={<Plus size={18} />}>
                        {t("employeesPage.addFirstEmployee")}
                    </Button>
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
                    {/* Discord-style Table Header */}
                    <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-4 bg-gray-50/80 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                        <div className="col-span-4 text-xs font-bold uppercase tracking-widest text-gray-500">{t("employeesPage.colAdministrator")}</div>
                        <div className="col-span-5 text-xs font-bold uppercase tracking-widest text-gray-500">{t("employeesPage.colPermissions")}</div>
                        <div className="col-span-2 text-xs font-bold uppercase tracking-widest text-gray-500">{t("employeesPage.colStatus")}</div>
                        <div className="col-span-1"></div>
                    </div>

                    {/* Admin Rows */}
                    <div className="divide-y divide-gray-50 dark:divide-gray-800">
                        {filteredAdmins.map((admin) => {
                            const adminId = admin.id;
                            return (
                                <div
                                    key={adminId}
                                    className={`group relative transition-all duration-200 ${hoveredAdmin === adminId ? 'bg-gray-50/80 dark:bg-gray-800/50' : ''}`}
                                    onMouseEnter={() => setHoveredAdmin(adminId!)}
                                    onMouseLeave={() => setHoveredAdmin(null)}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 items-center">
                                        {/* Admin Info */}
                                        <div className="col-span-4 flex items-center gap-4">
                                            <div className="relative">
                                                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-brand-500/20">
                                                    {admin.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-success border-2 border-white dark:border-gray-900"></div>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-gray-900 dark:text-white truncate">{admin.name}</p>
                                                    {(admin.permissions?.length || 0) >= 6 && (
                                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-wider">
                                                            <Crown size={10} /> {t("employeesPage.owner")}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 truncate flex items-center gap-1.5">
                                                    <Mail size={12} />
                                                    {admin.email}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Permissions */}
                                        <div className="col-span-5">
                                            <div className="flex flex-wrap gap-1.5">
                                                {admin.permissions?.length > 0 ? (
                                                    admin.permissions.map((perm) => {
                                                        const config = permissionConfig[perm] || { icon: Shield, color: "text-gray-500 bg-gray-100" };
                                                        const Icon = config.icon;
                                                        return (
                                                            <span
                                                                key={perm}
                                                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${config.color} text-[11px] font-semibold`}
                                                            >
                                                                <Icon size={11} />
                                                                {perm.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                                                            </span>
                                                        );
                                                    })
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">{t("employeesPage.noPermissions")}</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Status */}
                                        <div className="col-span-2">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${admin.isActive !== false
                                                ? 'bg-success/10 text-success'
                                                : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                                                }`}>
                                                <span className={`h-2 w-2 rounded-full ${admin.isActive !== false ? 'bg-success' : 'bg-gray-400'}`}></span>
                                                {admin.isActive !== false ? t("employeesPage.active") : t("employeesPage.inactive")}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="col-span-1 flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(admin)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-brand-50 hover:text-brand-500 transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Edit3 size={16} />
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(admin)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-error/10 hover:text-error transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredAdmins.length === 0 && (
                            <div className="py-20 text-center">
                                <div className="h-16 w-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                                    <Search size={32} className="text-gray-300" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">{t("employeesPage.noResults")}</h3>
                                <p className="text-sm text-gray-500">{t("employeesPage.noResultsDesc", { term: searchTerm })}</p>
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="mt-4 text-brand-500 font-bold text-sm hover:underline"
                                >
                                    {t("employeesPage.clearSearch")}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Create Modal - Discord Style */}
            <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[640px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        {t("employeesPage.createModalTitle")}
                    </h4>
                    <p className="text-brand-100 text-sm mt-1">{t("employeesPage.createModalDesc")}</p>
                </div>

                <form onSubmit={handleCreate} className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>{t("employeesPage.fullName")}</Label>
                            <Input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="John Doe"
                                required
                            />
                        </div>
                        <div>
                            <Label>{t("employeesPage.email")}</Label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@salon.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <Label>{t("employeesPage.password")}</Label>
                        <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <Label className="!mb-0">{t("employeesPage.permissions")}</Label>
                            <div className="flex gap-2">
                                <button type="button" onClick={selectAllPermissions} className="text-xs text-brand-500 hover:text-brand-600 font-semibold">{t("employeesPage.selectAll")}</button>
                                <span className="text-gray-300">|</span>
                                <button type="button" onClick={clearAllPermissions} className="text-xs text-gray-500 hover:text-gray-600 font-semibold">{t("employeesPage.clear")}</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {permissions.map((perm) => {
                                const config = permissionConfig[perm.key] || { icon: Shield, color: "text-gray-500 bg-gray-100" };
                                const Icon = config.icon;
                                const isSelected = selectedPermissions.includes(perm.key);
                                return (
                                    <button
                                        key={perm.key}
                                        type="button"
                                        onClick={() => togglePermission(perm.key)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left relative ${isSelected
                                            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10'
                                            : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 bg-gray-50/50 dark:bg-gray-800/50'
                                            }`}
                                    >
                                        {(perm.key === 'branches' || perm.key === 'branch_admins') && (
                                            <div className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-brand-500 text-white text-[8px] font-black uppercase tracking-tighter rounded-full shadow-lg border border-white dark:border-gray-900 z-10 animate-bounce">
                                                Linked
                                            </div>
                                        )}
                                        <div className={`p-2 rounded-lg transition-colors ${isSelected ? 'bg-brand-500 text-white' : config.color}`}>
                                            <Icon size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{perm.label}</p>
                                            <p className="text-[11px] text-gray-500 truncate">{perm.description}</p>
                                        </div>
                                        {isSelected && (
                                            <Check size={16} className="text-brand-500 flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button type="button" variant="outline" className="w-full" onClick={closeModal} disabled={isSubmitting}>
                            {t("employeesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            {t("employeesPage.createEmployee")}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal - Discord Style */}
            <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} className="max-w-[640px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-700 to-gray-800 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Settings size={20} />
                        </div>
                        {t("employeesPage.editModalTitle")}
                    </h4>
                    <p className="text-gray-300 text-sm mt-1">{t("employeesPage.editModalDesc", { name: selectedAdmin?.name ?? "" })}</p>
                </div>

                <form onSubmit={handleUpdate} className="p-6 space-y-5">
                    <div>
                        <Label>{t("employeesPage.fullName")}</Label>
                        <Input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full Name"
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <Label className="!mb-0">{t("employeesPage.permissions")}</Label>
                            <div className="flex gap-2">
                                <button type="button" onClick={selectAllPermissions} className="text-xs text-brand-500 hover:text-brand-600 font-semibold">{t("employeesPage.selectAll")}</button>
                                <span className="text-gray-300">|</span>
                                <button type="button" onClick={clearAllPermissions} className="text-xs text-gray-500 hover:text-gray-600 font-semibold">{t("employeesPage.clear")}</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {permissions.map((perm) => {
                                const config = permissionConfig[perm.key] || { icon: Shield, color: "text-gray-500 bg-gray-100" };
                                const Icon = config.icon;
                                const isSelected = selectedPermissions.includes(perm.key);
                                return (
                                    <button
                                        key={perm.key}
                                        type="button"
                                        onClick={() => togglePermission(perm.key)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left relative ${isSelected
                                            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10'
                                            : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 bg-gray-50/50 dark:bg-gray-800/50'
                                            }`}
                                    >
                                        {(perm.key === 'branches' || perm.key === 'branch_admins') && (
                                            <div className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-brand-500 text-white text-[8px] font-black uppercase tracking-tighter rounded-full shadow-lg border border-white dark:border-gray-900 z-10 animate-pulse">
                                                Linked
                                            </div>
                                        )}
                                        <div className={`p-2 rounded-lg transition-colors ${isSelected ? 'bg-brand-500 text-white' : config.color}`}>
                                            <Icon size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{perm.label}</p>
                                            <p className="text-[11px] text-gray-500 truncate">{perm.description}</p>
                                        </div>
                                        {isSelected && (
                                            <Check size={16} className="text-brand-500 flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button type="button" variant="outline" className="w-full" onClick={() => setEditModalOpen(false)} disabled={isSubmitting}>
                            {t("employeesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            {t("employeesPage.saveChanges")}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} className="max-w-[420px] !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-error to-red-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="pin -2 bg-white/20 rounded-lg">
                            <AlertTriangle size={20} />
                        </div>
                        {t("employeesPage.deleteModalTitle")}
                    </h4>
                </div>
                <div className="p-6">
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {t("employeesPage.deleteModalDesc", { name: selectedAdmin?.name ?? "" })}
                    </p>

                    <div className="flex gap-3">
                        <Button variant="outline" className="w-full" onClick={() => setDeleteModalOpen(false)}>
                            {t("employeesPage.cancel")}
                        </Button>
                        <Button
                            className="w-full !bg-error hover:!bg-error/90"
                            onClick={handleDelete}
                            loading={isSubmitting}
                        >
                            {t("employeesPage.delete")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
