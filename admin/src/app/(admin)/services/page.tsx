"use client";
import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Scissors, Plus, Trash2, Edit3, Clock, DollarSign, AlertTriangle, Globe, Package, Power, CheckCircle, XCircle, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { serviceService, Service } from "@/services/service.service";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useBranches } from "@/hooks/useBranches";
import Select from "@/components/form/Select";
import { X } from "lucide-react";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

export interface ServiceFormData {
    name?: string;
    names?: string[];
    description: string;
    price: number;
    duration: number;
    branchId: string;
}

export default function ServicesPage() {
    const { t } = useI18n();
    const { formatAmount } = useAmountDisplay();
    const { data: branches = [] } = useBranches();
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isOpen, openModal: openCreateModalRaw, closeModal: closeCreateModalRaw } = useModal();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [hoveredService, setHoveredService] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Custom Multi-select state
    const [nameInputValue, setNameInputValue] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Filtering state
    const [searchQuery, setSearchQuery] = useState("");
    const [branchFilter, setBranchFilter] = useState("all");

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        control,
        formState: { errors },
    } = useForm<ServiceFormData>({
        defaultValues: {
            name: "",
            names: [],
            description: "",
            price: 0,
            duration: 30,
            branchId: "",
        }
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await serviceService.getAll();
            setServices(data);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to load services");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        reset({
            name: "",
            names: [],
            description: "",
            price: 0,
            duration: 30,
            branchId: "",
        });
    };

    const openCreateModal = () => {
        resetForm();
        openCreateModalRaw();
    };

    const closeCreateModal = () => {
        closeCreateModalRaw();
        resetForm();
    };

    const handleCreate: SubmitHandler<ServiceFormData> = async (data) => {
        if (!data.name && (!data.names || data.names.length === 0)) {
            toast.error("Please enter a new name or select existing names");
            return;
        }

        setIsSubmitting(true);
        try {
            const namesToCreate = [...(data.names || [])];
            if (data.name && data.name.trim() !== '') {
                namesToCreate.push(data.name.trim());
            }

            await Promise.all(namesToCreate.map(name => 
                serviceService.create({
                    name,
                    description: data.description || "",
                    price: data.price,
                    duration: data.duration,
                    branchId: data.branchId
                })
            ));

            toast.success("Service(s) created successfully");
            closeCreateModal();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to create service");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate: SubmitHandler<ServiceFormData> = async (data) => {
        if (!selectedService) return;
        
        const namesToUpdateOrCreate = [...(data.names || [])];
        if (data.name && data.name.trim() !== '') {
            if (!namesToUpdateOrCreate.includes(data.name.trim())) {
                namesToUpdateOrCreate.push(data.name.trim());
            }
        }

        if (namesToUpdateOrCreate.length === 0) {
            toast.error("Name is required");
            return;
        }

        setIsSubmitting(true);
        try {
            // Update the existing service with the first name
            await serviceService.update(selectedService.id, {
                name: namesToUpdateOrCreate[0],
                description: data.description || "",
                price: data.price,
                duration: data.duration,
                isActive: selectedService.isActive,
            });

            // If there are more names, create them
            if (namesToUpdateOrCreate.length > 1) {
                await Promise.all(namesToUpdateOrCreate.slice(1).map(name => 
                    serviceService.create({
                        name,
                        description: data.description || "",
                        price: data.price,
                        duration: data.duration,
                        branchId: data.branchId
                    })
                ));
            }

            toast.success("Service updated successfully");
            setEditModalOpen(false);
            resetForm();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to update service");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (service: Service) => {
        setIsSubmitting(true);
        try {
            await serviceService.update(service.id, {
                isActive: !service.isActive
            });
            toast.success(`Service ${service.isActive ? 'deactivated' : 'activated'} successfully`);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update status");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = (service: Service) => {
        setSelectedService(service);
        setValue("name", "");
        setValue("names", [service.name]);
        setValue("description", service.description || "");
        setValue("price", service.price);
        setValue("duration", service.duration);
        setValue("branchId", service.branchId);
        setNameInputValue("");
        setEditModalOpen(true);
    };


    const formatPrice = (price: number) =>
        formatAmount(price, { minFractionDigits: 2, maxFractionDigits: 2 });

    const filteredServices = services.filter(service => {
        const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            service.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesBranch = branchFilter === "all" || service.branchId === branchFilter;
        return matchesSearch && matchesBranch;
    });

    if (isLoading) {
        return (
            <div className="w-full space-y-6">
                <PageBreadcrumb pageTitle={t("servicesPage.title")} />
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
                </div>
            </div>
        );
    }

    const uniqueServiceNames = Array.from(new Set(services.map(s => s.name)));
    const filteredNameOptions = uniqueServiceNames.filter(name => 
        name.toLowerCase().includes(nameInputValue.toLowerCase()) && 
        !(control._formValues.names || []).includes(name)
    );

    return (
        <div className="w-full">
            <PageBreadcrumb pageTitle={t("servicesPage.title")} />
            <div className="mb-8 mt-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <Scissors size={28} className="text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                <Scissors size={14} />
                                {filteredServices.length} of {services.length} service{services.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={openCreateModal}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-brand-500/20 !py-3 !px-5"
                    >
                        {t("servicesPage.addService")}
                    </Button>
                </div>

                {/* Filters Section */}
                <div className="mt-6 flex flex-col md:flex-row gap-4 items-center bg-white dark:bg-white/[0.03] p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="relative flex-1 w-full">
                        <Scissors className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder={t("servicesPage.searchPlaceholder")}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all dark:text-white"
                        />
                    </div>
                    <div className="w-full md:w-64">
                        <Select
                            value={branchFilter}
                            options={[
                                { value: "all", label: t("servicesPage.allBranches") },
                                ...branches.map(b => ({ value: b.id, label: b.name }))
                            ]}
                            onChange={(val) => setBranchFilter(val)}
                        />
                    </div>
                </div>
            </div>

            {services.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
                        <Package size={48} className="text-purple-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">{t("servicesPage.emptyTitle")}</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium max-w-sm mx-auto">
                        {t("servicesPage.emptyDesc")}
                    </p>
                    <Button onClick={openCreateModal} startIcon={<Plus size={18} />}>
                        {t("servicesPage.addFirstService")}
                    </Button>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                    <div className="max-w-full overflow-x-auto text-start">
                        <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
                            <thead className="border-gray-100 dark:border-gray-800 border-y">
                                <tr>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[200px]">{t("servicesPage.colServiceDetails")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[150px]">{t("servicesPage.colBranch")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[120px]">{t("servicesPage.colDuration")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-start text-xs uppercase tracking-wider min-w-[100px]">{t("servicesPage.colPrice")}</th>
                                    <th className="py-4 px-4 font-bold text-gray-400 text-end text-xs uppercase tracking-wider min-w-[100px]">{t("servicesPage.colActions")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {filteredServices.map((service) => {
                                    const serviceId = service.id;
                                    const branch = branches.find(b => b.id === service.branchId);

                                    return (
                                        <tr key={serviceId} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                            <td className="py-4 px-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-gray-900 dark:text-white">{service.name}</span>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className={`inline-flex items-center gap-0.5 text-[10px] uppercase font-bold ${service.isActive ? 'text-green-500' : 'text-red-500'}`}>
                                                            {service.isActive ? (
                                                                <><CheckCircle size={10} /> {t("servicesPage.active")}</>
                                                            ) : (
                                                                <><XCircle size={10} /> {t("servicesPage.inactive")}</>
                                                            )}
                                                        </span>
                                                        {service.description && (
                                                            <span className="text-[10px] text-gray-400 font-medium truncate max-w-[200px]">
                                                                • {service.description}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-bold ring-1 ring-purple-500/10">
                                                    <MapPin size={12} /> {branch?.name || t("servicesPage.unknown")}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <Clock size={14} className="text-gray-400" />
                                                    {service.duration} mins
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 font-bold text-gray-900 dark:text-white text-sm">
                                                {formatPrice(service.price)}
                                            </td>
                                            <td className="py-4 px-4 text-end">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        onClick={() => openEditModal(service)}
                                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-purple-50 hover:text-purple-500 transition-all"
                                                        title={t("servicesPage.editService")}
                                                    >
                                                        <Edit3 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleStatus(service)}
                                                        className={`p-2 rounded-lg transition-all ${service.isActive
                                                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-red-50 hover:text-red-500'
                                                            : 'bg-green-100 dark:bg-green-900/30 text-green-600 hover:bg-green-200'
                                                            }`}
                                                        title={service.isActive ? t("servicesPage.deactivate") : t("servicesPage.activate")}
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
            <Modal isOpen={isOpen} onClose={closeCreateModal} className="max-w-[500px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        {t("servicesPage.createModalTitle")}
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">{t("servicesPage.createModalDesc")}</p>
                </div>

                <form onSubmit={handleSubmit(handleCreate)} className="p-6 space-y-5">
                    <div>
                        <Label>{t("servicesPage.selectBranch")}</Label>
                        <Controller
                            name="branchId"
                            control={control}
                            rules={{ required: "Branch is required" }}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    options={branches.map(b => ({ value: b.id, label: b.name }))}
                                    placeholder={t("servicesPage.selectBranchPlaceholder")}
                                    onChange={(value) => field.onChange(value)}
                                />
                            )}
                        />
                        {errors.branchId && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.branchId.message}</p>
                        )}
                    </div>

                    <div className="relative">
                        <Label>{t("servicesPage.serviceNames")}</Label>
                        <Controller
                            name="names"
                            control={control}
                            render={({ field }) => (
                                <div className="relative">
                                    <div 
                                        className={`min-h-[44px] w-full items-center flex flex-wrap gap-2 rounded-lg border px-3 py-2 text-sm shadow-theme-xs transition-all dark:bg-gray-900 ${isDropdownOpen ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-gray-300 dark:border-gray-700'}`}
                                        onClick={() => setIsDropdownOpen(true)}
                                    >
                                        {(field.value || []).map((name: string) => (
                                            <span key={name} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 font-medium">
                                                {name}
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    field.onChange((field.value || []).filter(v => v !== name));
                                                }} className="hover:text-brand-900 dark:hover:text-brand-200">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                        <input
                                            type="text"
                                            value={nameInputValue}
                                            onChange={(e) => {
                                                setNameInputValue(e.target.value);
                                                setIsDropdownOpen(true);
                                            }}
                                            onFocus={() => setIsDropdownOpen(true)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && nameInputValue.trim() !== '') {
                                                    e.preventDefault();
                                                    if (!(field.value || []).includes(nameInputValue.trim())) {
                                                        field.onChange([...(field.value || []), nameInputValue.trim()]);
                                                    }
                                                    setNameInputValue("");
                                                }
                                                if (e.key === 'Backspace' && nameInputValue === '' && (field.value || []).length > 0) {
                                                    const newArr = [...(field.value || [])];
                                                    newArr.pop();
                                                    field.onChange(newArr);
                                                }
                                            }}
                                            onBlur={() => {
                                                setTimeout(() => setIsDropdownOpen(false), 200);
                                            }}
                                            placeholder={(field.value || []).length === 0 ? t("servicesPage.serviceNamesPlaceholder") : ""}
                                            className="flex-1 bg-transparent min-w-[120px] outline-none text-gray-800 dark:text-gray-200 placeholder:text-gray-400"
                                        />
                                    </div>
                                    
                                    {isDropdownOpen && (nameInputValue || filteredNameOptions.length > 0) && (
                                        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                            {nameInputValue && !uniqueServiceNames.includes(nameInputValue.trim()) && (
                                                <div 
                                                    className="px-4 py-2.5 hover:bg-brand-50 dark:hover:bg-brand-500/10 cursor-pointer text-sm font-medium text-brand-600 dark:text-brand-400 border-b border-gray-100 dark:border-gray-700/50 flex items-center gap-2"
                                                    onClick={() => {
                                                        if (!(field.value || []).includes(nameInputValue.trim())) {
                                                            field.onChange([...(field.value || []), nameInputValue.trim()]);
                                                        }
                                                        setNameInputValue("");
                                                    }}
                                                >
                                                    <Plus size={16} /> {t("servicesPage.addName", { name: nameInputValue })}
                                                </div>
                                            )}
                                            {filteredNameOptions.map(name => (
                                                <div 
                                                    key={name}
                                                    className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer text-sm text-gray-700 dark:text-gray-300"
                                                    onClick={() => {
                                                        if (!(field.value || []).includes(name)) {
                                                            field.onChange([...(field.value || []), name]);
                                                        }
                                                        setNameInputValue("");
                                                    }}
                                                >
                                                    {name}
                                                </div>
                                            ))}
                                            {filteredNameOptions.length === 0 && !nameInputValue && (
                                                <div className="px-4 py-3 text-sm text-gray-500 text-center">{t("servicesPage.noExistingServices")}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    <div>
                        <Label>{t("servicesPage.description")}</Label>
                        <textarea
                            {...register("description", {
                                maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                            })}
                            placeholder={t("servicesPage.descriptionPlaceholder")}
                            className={`w-full h-24 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                        />
                        {errors.description && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>{t("servicesPage.price")}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="25.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    max: { value: 100000, message: "Price cannot exceed 100,000" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>
                        <div>
                            <Label>{t("servicesPage.durationMins")}</Label>
                            <Input
                                type="number"
                                placeholder="30"
                                {...register("duration", {
                                    required: "Duration is required",
                                    min: { value: 1, message: "Duration must be at least 1 minute" },
                                    max: { value: 480, message: "Duration cannot exceed 480 minutes" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.duration}
                                hint={errors.duration?.message}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button type="button" variant="outline" className="w-full" onClick={closeCreateModal} disabled={isSubmitting}>
                            {t("servicesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            {t("servicesPage.createService")}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} className="max-w-[500px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-700 to-gray-800 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Edit3 size={20} />
                        </div>
                        {t("servicesPage.editModalTitle")}
                    </h4>
                    <p className="text-gray-300 text-sm mt-1">Update <strong className="text-white">{selectedService?.name}</strong></p>
                </div>

                <form onSubmit={handleSubmit(handleUpdate)} className="p-6 space-y-5">
                    <div>
                        <Label>{t("servicesPage.selectBranch")}</Label>
                        <Controller
                            name="branchId"
                            control={control}
                            rules={{ required: "Branch is required" }}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    options={branches.map(b => ({ value: b.id, label: b.name }))}
                                    placeholder={t("servicesPage.selectBranchPlaceholder")}
                                    onChange={(value) => field.onChange(value)}
                                />
                            )}
                        />
                        {errors.branchId && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.branchId.message}</p>
                        )}
                    </div>

                    <div className="relative">
                        <Label>{t("servicesPage.serviceNames")}</Label>
                        <Controller
                            name="names"
                            control={control}
                            render={({ field }) => (
                                <div className="relative">
                                    <div 
                                        className={`min-h-[44px] w-full items-center flex flex-wrap gap-2 rounded-lg border px-3 py-2 text-sm shadow-theme-xs transition-all dark:bg-gray-900 ${isDropdownOpen ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-gray-300 dark:border-gray-700'}`}
                                        onClick={() => setIsDropdownOpen(true)}
                                    >
                                        {(field.value || []).map((name: string) => (
                                            <span key={name} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 font-medium">
                                                {name}
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    field.onChange((field.value || []).filter(v => v !== name));
                                                }} className="hover:text-brand-900 dark:hover:text-brand-200">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                        <input
                                            type="text"
                                            value={nameInputValue}
                                            onChange={(e) => {
                                                setNameInputValue(e.target.value);
                                                setIsDropdownOpen(true);
                                            }}
                                            onFocus={() => setIsDropdownOpen(true)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && nameInputValue.trim() !== '') {
                                                    e.preventDefault();
                                                    if (!(field.value || []).includes(nameInputValue.trim())) {
                                                        field.onChange([...(field.value || []), nameInputValue.trim()]);
                                                    }
                                                    setNameInputValue("");
                                                }
                                                if (e.key === 'Backspace' && nameInputValue === '' && (field.value || []).length > 0) {
                                                    const newArr = [...(field.value || [])];
                                                    newArr.pop();
                                                    field.onChange(newArr);
                                                }
                                            }}
                                            onBlur={() => {
                                                setTimeout(() => setIsDropdownOpen(false), 200);
                                            }}
                                            placeholder={(field.value || []).length === 0 ? t("servicesPage.serviceNamesPlaceholder") : ""}
                                            className="flex-1 bg-transparent min-w-[120px] outline-none text-gray-800 dark:text-gray-200 placeholder:text-gray-400"
                                        />
                                    </div>
                                    
                                    {isDropdownOpen && (nameInputValue || filteredNameOptions.length > 0) && (
                                        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                            {nameInputValue && !uniqueServiceNames.includes(nameInputValue.trim()) && (
                                                <div 
                                                    className="px-4 py-2.5 hover:bg-brand-50 dark:hover:bg-brand-500/10 cursor-pointer text-sm font-medium text-brand-600 dark:text-brand-400 border-b border-gray-100 dark:border-gray-700/50 flex items-center gap-2"
                                                    onClick={() => {
                                                        if (!(field.value || []).includes(nameInputValue.trim())) {
                                                            field.onChange([...(field.value || []), nameInputValue.trim()]);
                                                        }
                                                        setNameInputValue("");
                                                    }}
                                                >
                                                    <Plus size={16} /> {t("servicesPage.addName", { name: nameInputValue })}
                                                </div>
                                            )}
                                            {filteredNameOptions.map(name => (
                                                <div 
                                                    key={name}
                                                    className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer text-sm text-gray-700 dark:text-gray-300"
                                                    onClick={() => {
                                                        if (!(field.value || []).includes(name)) {
                                                            field.onChange([...(field.value || []), name]);
                                                        }
                                                        setNameInputValue("");
                                                    }}
                                                >
                                                    {name}
                                                </div>
                                            ))}
                                            {filteredNameOptions.length === 0 && !nameInputValue && (
                                                <div className="px-4 py-3 text-sm text-gray-500 text-center">{t("servicesPage.noExistingServices")}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    <div>
                        <Label>{t("servicesPage.description")}</Label>
                        <textarea
                            {...register("description", {
                                maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                            })}
                            placeholder={t("servicesPage.descriptionPlaceholder")}
                            className={`w-full h-24 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                        />
                        {errors.description && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>{t("servicesPage.price")}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="25.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    max: { value: 100000, message: "Price cannot exceed 100,000" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>
                        <div>
                            <Label>{t("servicesPage.durationMins")}</Label>
                            <Input
                                type="number"
                                placeholder="30"
                                {...register("duration", {
                                    required: "Duration is required",
                                    min: { value: 1, message: "Duration must be at least 1 minute" },
                                    max: { value: 480, message: "Duration cannot exceed 480 minutes" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.duration}
                                hint={errors.duration?.message}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button type="button" variant="outline" className="w-full" onClick={() => setEditModalOpen(false)} disabled={isSubmitting}>
                            {t("servicesPage.cancel")}
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            {t("servicesPage.saveChanges")}
                        </Button>
                    </div>
                </form>
            </Modal>

        </div>
    );
}
