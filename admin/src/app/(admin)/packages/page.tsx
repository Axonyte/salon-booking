"use client";
import React, { useState, useEffect, useRef } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Scissors, Plus, Edit3, Clock, Package as PackageIcon, Check, Power, CheckCircle, XCircle, MapPin, Camera, Loader2, ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { packageService, Package } from "@/services/package.service";
import { galleryService } from "@/services/gallery.service";
import { serviceService, Service } from "@/services/service.service";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useBranches } from "@/hooks/useBranches";
import Select from "@/components/form/Select";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

export interface PackageFormData {
    name: string;
    description: string;
    price: number;
    services: string[];
    branchId: string;
}

export default function PackagesPage() {
    const { t } = useI18n();
    const { formatAmount } = useAmountDisplay();
    const { data: branches = [] } = useBranches();
    const [packages, setPackages] = useState<Package[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isOpen, openModal: openCreateModalRaw, closeModal: closeCreateModalRaw } = useModal();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [hoveredPackage, setHoveredPackage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [servicesLoading, setServicesLoading] = useState(false);
    const [serviceSearchQuery, setServiceSearchQuery] = useState("");
    const [packageImageKey, setPackageImageKey] = useState<string | null>(null);
    const [packageImagePreviewUrl, setPackageImagePreviewUrl] = useState<string | null>(null);
    const [isUploadingPackageImage, setIsUploadingPackageImage] = useState(false);
    const packageImageInputCreateRef = useRef<HTMLInputElement>(null);
    const packageImageInputEditRef = useRef<HTMLInputElement>(null);

    // Filtering state
    const [searchQuery, setSearchQuery] = useState("");
    const [branchFilter, setBranchFilter] = useState("all");

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        control,
        formState: { errors },
    } = useForm<PackageFormData>({
        defaultValues: {
            name: "",
            description: "",
            price: 0,
            services: [],
            branchId: "",
        }
    });

    const selectedServices = watch("services") || [];
    const selectedBranchId = watch("branchId");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [pkgsData] = await Promise.all([
                packageService.getAll(),
            ]);

            setPackages(pkgsData);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to load data");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        reset({
            name: "",
            description: "",
            price: 0,
            services: [],
            branchId: "",
        });
        setPackageImageKey(null);
        setPackageImagePreviewUrl(null);
    };

    const openCreateModal = () => {
        resetForm();
        openCreateModalRaw();
    };

    const closeCreateModal = () => {
        closeCreateModalRaw();
        resetForm();
    };

    useEffect(() => {
        let cancelled = false;
        if (!packageImageKey) {
            setPackageImagePreviewUrl(null);
            return;
        }
        galleryService
            .getStorageSignedUrl(packageImageKey)
            .then((url) => {
                if (!cancelled) setPackageImagePreviewUrl(url);
            })
            .catch(() => {
                if (!cancelled) setPackageImagePreviewUrl(null);
            });
        return () => {
            cancelled = true;
        };
    }, [packageImageKey]);

    const handlePackageImagePick = async (file: File) => {
        setIsUploadingPackageImage(true);
        try {
            const { imageKey } = await galleryService.uploadStorageFile(file, "packages");
            setPackageImageKey(imageKey);
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to upload image");
        } finally {
            setIsUploadingPackageImage(false);
        }
    };

    const handleCreate: SubmitHandler<PackageFormData> = async (data) => {
        if (data.services.length === 0) {
            toast.error("Please select at least one service");
            return;
        }
        setIsSubmitting(true);
        try {
            await packageService.create({
                ...data,
                ...(packageImageKey ? { imageKey: packageImageKey } : {}),
            });
            toast.success("Package created successfully");
            closeCreateModal();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to create package");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate: SubmitHandler<PackageFormData> = async (data) => {
        if (!selectedPackage) return;
        if (data.services.length === 0) {
            toast.error("Please select at least one service");
            return;
        }
        setIsSubmitting(true);
        try {
            await packageService.update(selectedPackage.id, {
                ...data,
                imageKey: packageImageKey ?? "",
            });
            toast.success("Package updated successfully");
            setEditModalOpen(false);
            resetForm();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to update package");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (pkg: Package) => {
        setIsSubmitting(true);
        try {
            await packageService.update(pkg.id, {
                isActive: !pkg.isActive
            });
            toast.success(`Package ${pkg.isActive ? 'deactivated' : 'activated'} successfully`);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update status");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = async (pkg: Package) => {
        setSelectedPackage(pkg);
        setValue("name", pkg.name);
        setValue("description", pkg.description || "");
        setValue("price", pkg.price);
        setValue("services", pkg.services.map((s: any) => s.id || s._id || s));
        setValue("branchId", pkg.branchId || "");
        setPackageImageKey(pkg.imageKey?.trim() ? pkg.imageKey : null);
        setEditModalOpen(true);
        
        // Fetch services for this branch if we don't have them
        if (pkg.branchId) {
            fetchServicesByBranch(pkg.branchId);
        }
    };

    const fetchServicesByBranch = async (branchId: string) => {
        if (!branchId) return;
        setServicesLoading(true);
        try {
            // Using serviceApi if available or serviceService.getAll with params
            const svcs = await serviceService.getAll(branchId);
            setServices(svcs);
        } catch (error) {
            toast.error("Failed to load services for this branch");
        } finally {
            setServicesLoading(false);
        }
    };


    const toggleService = (serviceId: string) => {
        const currentSelected = watch("services") || [];
        if (currentSelected.includes(serviceId)) {
            setValue("services", currentSelected.filter(id => id !== serviceId));
        } else {
            setValue("services", [...currentSelected, serviceId]);
        }
    };

    const formatPrice = (price: number) =>
        formatAmount(price, { minFractionDigits: 2, maxFractionDigits: 2 });

    if (isLoading) {
        return (
            <div className="w-full space-y-6">
                <PageBreadcrumb pageTitle={t("packagesPage.title")} />
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            </div>
        );
    }

    // List filtering
    const filteredPackages = packages.filter(pkg => {
        const matchesSearch = pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            pkg.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesBranch = branchFilter === "all" || pkg.branchId === branchFilter;
        return matchesSearch && matchesBranch;
    });

    // Filter services by active and search query
    const filteredServices = services
        .filter(s => s.isActive) // Only active services as requested
        .filter(s => s.name.toLowerCase().includes(serviceSearchQuery.toLowerCase()));

    return (
        <div className="w-full">
            <PageBreadcrumb pageTitle={t("packagesPage.title")} />
            <div className="mb-8 mt-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <PackageIcon size={28} className="text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                <PackageIcon size={14} />
                                {filteredPackages.length} of {packages.length} package{packages.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={openCreateModal}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-brand-500/20 !py-3 !px-5"
                    >
                        {t("packagesPage.addPackage")}
                    </Button>
                </div>

                {/* Filters Section */}
                <div className="mt-6 flex flex-col md:flex-row gap-4 items-center bg-white dark:bg-white/[0.03] p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="relative flex-1 w-full">
                        <PackageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder={t("packagesPage.searchPlaceholder")}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all dark:text-white"
                        />
                    </div>
                    <div className="w-full md:w-64">
                        <Select
                            value={branchFilter}
                            options={[
                                { value: "all", label: t("packagesPage.allBranches") },
                                ...branches.map(b => ({ value: b.id, label: b.name }))
                            ]}
                            onChange={(val) => setBranchFilter(val)}
                        />
                    </div>
                </div>
            </div>

            {packages.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
                        <PackageIcon size={48} className="text-blue-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">{t("packagesPage.emptyTitle")}</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium max-w-sm mx-auto">
                        {t("packagesPage.emptyDesc")}
                    </p>
                    <Button onClick={openCreateModal} startIcon={<Plus size={18} />}>
                        {t("packagesPage.addFirstPackage")}
                    </Button>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                    <div className="max-w-full overflow-x-auto text-start">
                        <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
                            <thead className="border-gray-100 dark:border-gray-800 border-y">
                                <tr>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[200px]">{t("packagesPage.colPackageDetails")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[150px]">{t("packagesPage.colBranch")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[250px]">{t("packagesPage.colIncludedServices")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[100px]">{t("packagesPage.colPrice")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-end text-xs uppercase tracking-wider min-w-[100px]">{t("packagesPage.colActions")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {filteredPackages.map((pkg) => {
                                    const pkgId = pkg.id;
                                    const branch = branches.find(b => b.id === pkg.branchId);

                                    return (
                                        <tr key={pkgId} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                            <td className="py-4 px-4">
                                                <div className="flex items-start gap-3">
                                                    <PackageListThumb imageKey={pkg.imageKey} />
                                                    <div className="flex flex-col min-w-0">
                                                    <span className="font-bold text-gray-900 dark:text-white">{pkg.name}</span>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className={`inline-flex items-center gap-0.5 text-[10px] uppercase font-bold ${pkg.isActive ? 'text-green-500' : 'text-red-500'}`}>
                                                            {pkg.isActive ? (
                                                                <><CheckCircle size={10} /> {t("packagesPage.active")}</>
                                                            ) : (
                                                                <><XCircle size={10} /> {t("packagesPage.inactive")}</>
                                                            )}
                                                        </span>
                                                        {pkg.description && (
                                                            <span className="text-[10px] text-gray-400 font-medium truncate max-w-[200px]">
                                                                • {pkg.description}
                                                            </span>
                                                        )}
                                                    </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold ring-1 ring-blue-500/10">
                                                    <MapPin size={12} /> {branch?.name || t("packagesPage.unknown")}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {pkg.services.map((svc) => (
                                                        <span
                                                            key={svc.id}
                                                            className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 uppercase border border-gray-200 dark:border-gray-700"
                                                        >
                                                            {svc.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 font-bold text-gray-900 dark:text-white text-sm">
                                                {formatPrice(pkg.price)}
                                            </td>
                                            <td className="py-4 px-4 text-end">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        onClick={() => openEditModal(pkg)}
                                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-blue-50 hover:text-blue-500 transition-all"
                                                        title={t("packagesPage.editPackage")}
                                                    >
                                                        <Edit3 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleStatus(pkg)}
                                                        className={`p-2 rounded-lg transition-all ${pkg.isActive
                                                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-red-50 hover:text-red-500'
                                                            : 'bg-green-100 dark:bg-green-900/30 text-green-600 hover:bg-green-200'
                                                            }`}
                                                        title={pkg.isActive ? t("packagesPage.deactivate") : t("packagesPage.activate")}
                                                    >
                                                        <Power size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isOpen} onClose={closeCreateModal} className="max-w-[550px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        {t("packagesPage.createModalTitle")}
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">{t("packagesPage.createModalDesc")}</p>
                </div>

                <form onSubmit={handleSubmit(handleCreate)} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 gap-5">
                        <div>
                            <Label>{t("packagesPage.selectBranch")}</Label>
                            <Controller
                                name="branchId"
                                control={control}
                                rules={{ required: "Branch is required" }}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        options={branches.map(b => ({ value: b.id, label: b.name }))}
                                        placeholder={t("packagesPage.selectBranchPlaceholder")}
                                        onChange={(value) => {
                                            field.onChange(value);
                                            setValue("services", []); // Reset selected services when branch changes
                                            fetchServicesByBranch(value); // Fetch new services for selected branch
                                        }}
                                    />
                                )}
                            />
                            {errors.branchId && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.branchId.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>{t("packagesPage.packageName")}</Label>
                            <Input
                                type="text"
                                placeholder={t("packagesPage.packageNamePlaceholder")}
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: { value: 2, message: "Name must be at least 2 characters" }
                                })}
                                error={!!errors.name}
                                hint={errors.name?.message}
                            />
                        </div>

                        <div>
                            <Label>{t("packagesPage.description")}</Label>
                            <textarea
                                {...register("description", {
                                    maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                                })}
                                placeholder={t("packagesPage.descriptionPlaceholder")}
                                className={`w-full h-20 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>{t("packagesPage.packageImage")}</Label>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-3">{t("packagesPage.packageImageHint")}</p>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                                    {packageImagePreviewUrl ? (
                                        <img src={packageImagePreviewUrl} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <ImageIcon className="h-8 w-8 text-gray-400" />
                                    )}
                                    {isUploadingPackageImage && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                            <Loader2 className="h-6 w-6 animate-spin text-white" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <input
                                        ref={packageImageInputCreateRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) void handlePackageImagePick(file);
                                            e.target.value = "";
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        startIcon={<Camera size={16} />}
                                        onClick={() => packageImageInputCreateRef.current?.click()}
                                        disabled={isUploadingPackageImage}
                                    >
                                        {packageImagePreviewUrl ? t("packagesPage.changeImage") : t("packagesPage.uploadImage")}
                                    </Button>
                                    {packageImageKey && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPackageImageKey(null)}
                                            disabled={isUploadingPackageImage}
                                        >
                                            {t("packagesPage.removeImage")}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label>{t("packagesPage.totalPrice")}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="45.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <Label className="!mb-0">{t("packagesPage.selectServices")}</Label>
                                {selectedBranchId && (
                                    <div className="relative w-48">
                                        <Scissors className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                        <input
                                            type="text"
                                            placeholder={t("packagesPage.searchServices")}
                                            value={serviceSearchQuery}
                                            onChange={(e) => setServiceSearchQuery(e.target.value)}
                                            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none focus:ring-1 focus:ring-purple-500"
                                        />
                                    </div>
                                )}
                            </div>
                            
                            {!selectedBranchId ? (
                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 rounded-xl text-center">
                                    <p className="text-sm text-yellow-700 dark:text-yellow-500">{t("packagesPage.selectBranchFirst")}</p>
                                </div>
                            ) : servicesLoading ? (
                                <div className="flex flex-col items-center justify-center p-8 space-y-3 bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800 rounded-xl">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                                    <p className="text-xs text-gray-500">{t("packagesPage.loadingServices")}</p>
                                </div>
                            ) : (
                                <div className="space-y-2 border border-gray-100 dark:border-gray-800 rounded-xl p-4 max-h-[300px] overflow-y-auto bg-gray-50/30 dark:bg-gray-900/30 custom-scrollbar">
                                    {filteredServices.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4 italic">
                                            {serviceSearchQuery ? t("packagesPage.noMatchingServices") : t("packagesPage.noActiveServices")}
                                        </p>
                                    ) : (
                                        filteredServices.map((svc) => {
                                            const svcId = svc.id || (svc as any)._id;
                                            const isSelected = selectedServices.includes(svcId);
                                            return (
                                                <div
                                                    key={svcId}
                                                    onClick={() => toggleService(svcId)}
                                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected
                                                        ? 'bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:border-purple-500/30 ring-1 ring-purple-500/10'
                                                        : 'bg-white border-gray-100 hover:border-purple-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600 shadow-sm'
                                                        }`}
                                                >
                                                    <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-purple-500 border-purple-500 text-white shadow-sm shadow-purple-500/30' : 'bg-transparent border-gray-300 dark:border-gray-600'
                                                        }`}>
                                                        {isSelected && <Check size={14} strokeWidth={4} />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <p className={`text-sm font-bold ${isSelected ? 'text-purple-700 dark:text-purple-400' : 'text-gray-700 dark:text-gray-200'}`}>{svc.name}</p>
                                                            <span className="text-xs font-bold text-gray-400">{formatPrice(svc.price)}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                                                            <Clock size={10} /> {svc.duration} mins
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}
                            {errors.services && (
                                <p className="mt-1 text-xs text-error-500 font-medium font-bold">Please select at least one service</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
                        <Button type="button" variant="outline" className="w-full" onClick={closeCreateModal} disabled={isSubmitting}>
                            {t("packagesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full shadow-lg shadow-purple-500/20 !bg-purple-500 hover:!bg-purple-600" loading={isSubmitting} disabled={filteredServices.length === 0}>
                            {t("packagesPage.createPackage")}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false);
                    setPackageImageKey(null);
                    setPackageImagePreviewUrl(null);
                }}
                className="max-w-[550px] m-4 !p-0 overflow-hidden"
            >
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Edit3 size={20} />
                        </div>
                        {t("packagesPage.editModalTitle")}
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">Update <strong className="text-white">{selectedPackage?.name}</strong></p>
                </div>

                <form onSubmit={handleSubmit(handleUpdate)} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 gap-5">
                        <div>
                            <Label>Select Branch</Label>
                            <Controller
                                name="branchId"
                                control={control}
                                rules={{ required: "Branch is required" }}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        options={branches.map(b => ({ value: b.id, label: b.name }))}
                                        placeholder={t("packagesPage.selectBranchPlaceholder")}
                                        onChange={(value) => {
                                            field.onChange(value);
                                            setValue("services", []); // Reset selected services when branch changes
                                        }}
                                    />
                                )}
                            />
                            {errors.branchId && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.branchId.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>{t("packagesPage.packageName")}</Label>
                            <Input
                                type="text"
                                placeholder={t("packagesPage.packageName")}
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: { value: 2, message: "Name must be at least 2 characters" }
                                })}
                                error={!!errors.name}
                                hint={errors.name?.message}
                            />
                        </div>

                        <div>
                            <Label>{t("packagesPage.description")}</Label>
                            <textarea
                                {...register("description", {
                                    maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                                })}
                                placeholder={t("packagesPage.descriptionPlaceholder")}
                                className={`w-full h-20 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>{t("packagesPage.packageImage")}</Label>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-3">{t("packagesPage.packageImageHint")}</p>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                                    {packageImagePreviewUrl ? (
                                        <img src={packageImagePreviewUrl} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <ImageIcon className="h-8 w-8 text-gray-400" />
                                    )}
                                    {isUploadingPackageImage && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                            <Loader2 className="h-6 w-6 animate-spin text-white" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <input
                                        ref={packageImageInputEditRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) void handlePackageImagePick(file);
                                            e.target.value = "";
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        startIcon={<Camera size={16} />}
                                        onClick={() => packageImageInputEditRef.current?.click()}
                                        disabled={isUploadingPackageImage}
                                    >
                                        {packageImagePreviewUrl ? t("packagesPage.changeImage") : t("packagesPage.uploadImage")}
                                    </Button>
                                    {packageImageKey && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPackageImageKey(null)}
                                            disabled={isUploadingPackageImage}
                                        >
                                            {t("packagesPage.removeImage")}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label>{t("packagesPage.colPrice")}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <Label className="!mb-0 block">{t("packagesPage.includedServices")}</Label>
                                {selectedBranchId && (
                                    <div className="relative w-48">
                                        <Scissors className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                        <input
                                            type="text"
                                            placeholder={t("packagesPage.searchServices")}
                                            value={serviceSearchQuery}
                                            onChange={(e) => setServiceSearchQuery(e.target.value)}
                                            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none focus:ring-1 focus:ring-purple-500"
                                        />
                                    </div>
                                )}
                            </div>
                            
                            {!selectedBranchId ? (
                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 rounded-xl text-center">
                                    <p className="text-sm text-yellow-700 dark:text-yellow-500">{t("packagesPage.selectBranchFirst")}</p>
                                </div>
                            ) : servicesLoading ? (
                                <div className="flex flex-col items-center justify-center p-8 space-y-3 bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800 rounded-xl">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                                    <p className="text-xs text-gray-500">{t("packagesPage.loadingServices")}</p>
                                </div>
                            ) : (
                                <div className="space-y-2 border border-gray-100 dark:border-gray-800 rounded-xl p-4 max-h-[300px] overflow-y-auto bg-gray-50/30 dark:bg-gray-900/30 custom-scrollbar">
                                    {filteredServices.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4 italic">
                                            {serviceSearchQuery ? t("packagesPage.noMatchingServices") : t("packagesPage.noActiveServices")}
                                        </p>
                                    ) : (
                                        filteredServices.map((svc) => {
                                            const svcId = svc.id || (svc as any)._id;
                                            const isSelected = selectedServices.includes(svcId);
                                            return (
                                                <div
                                                    key={svcId}
                                                    onClick={() => toggleService(svcId)}
                                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected
                                                        ? 'bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:border-purple-500/30 ring-1 ring-purple-500/10'
                                                        : 'bg-white border-gray-100 hover:border-purple-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600 shadow-sm'
                                                        }`}
                                                >
                                                    <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-purple-500 border-purple-500 text-white shadow-sm shadow-purple-500/30' : 'bg-transparent border-gray-300 dark:border-gray-600'
                                                        }`}>
                                                        {isSelected && <Check size={14} strokeWidth={4} />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <p className={`text-sm font-bold ${isSelected ? 'text-purple-700 dark:text-purple-400' : 'text-gray-700 dark:text-gray-200'}`}>{svc.name}</p>
                                                            <span className="text-xs font-bold text-gray-400">{formatPrice(svc.price)}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                                                            <Clock size={10} /> {svc.duration} mins
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                                setEditModalOpen(false);
                                setPackageImageKey(null);
                                setPackageImagePreviewUrl(null);
                            }}
                            disabled={isSubmitting}
                        >
                            {t("packagesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full shadow-lg shadow-purple-500/20 !bg-purple-500 hover:!bg-purple-600" loading={isSubmitting}>
                            {t("packagesPage.saveChanges")}
                        </Button>
                    </div>
                </form>
            </Modal>

        </div>
    );
}

function PackageListThumb({ imageKey }: { imageKey?: string }) {
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
        const key = imageKey?.trim();
        if (!key) {
            setUrl(null);
            return;
        }
        let cancelled = false;
        galleryService
            .getStorageSignedUrl(key)
            .then((u) => {
                if (!cancelled) setUrl(u);
            })
            .catch(() => {
                if (!cancelled) setUrl(null);
            });
        return () => {
            cancelled = true;
        };
    }, [imageKey]);
    return (
        <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
            {url ? (
                <img src={url} alt="" className="h-full w-full object-cover" />
            ) : (
                <PackageIcon size={18} className="text-gray-400" />
            )}
        </div>
    );
}
