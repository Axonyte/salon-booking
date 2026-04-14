"use client";

import React from "react";
import Image from "next/image";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import ComponentCard from "@/components/common/ComponentCard";
import {
    useBarber,
    useUpdateBarber,
    useUploadBarberGalleryImage,
    useRemoveBarberGalleryImage,
} from "@/hooks/api/useBarberQueries";
import { useServices } from "@/hooks/api/useServiceQueries";
import { useParams, useRouter } from "next/navigation";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import BarberAvatar from "@/components/barbers/BarberAvatar";
import SignedImage from "@/components/common/SignedImage";
import TimePicker from "@/components/common/TimePicker";
import { PhotoIcon } from "@/icons";
import { barberService } from "@/services/barber.service";
import {
    BARBER_WEEK_DAYS,
    buildBarberWorkingHoursPayload,
    parseBarberWorkingHoursForForm,
} from "@/utils/barberWorkingHours";
import { Trash2, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useI18n } from "@/i18n/I18nProvider";

export default function EditBarber() {
    const { t } = useI18n();
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const router = useRouter();
    const { data: barber, isLoading } = useBarber(barberId);
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? t("dashboard.branchFallback");
    const { data: branchServices } = useServices(branchId);
    const { mutateAsync: updateBarberAsync, isPending } = useUpdateBarber();
    const { mutateAsync: uploadGalleryAsync, isPending: isUploadingGallery } = useUploadBarberGalleryImage();
    const { mutateAsync: removeGalleryAsync, isPending: isRemovingGallery } = useRemoveBarberGalleryImage();

    const [selectedAvatarFile, setSelectedAvatarFile] = React.useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);

    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        specialization: "",
        experience: "",
        bio: "",
        status: "active" as "active" | "inactive" | "on_leave",
    });

    const [selectedServiceIds, setSelectedServiceIds] = React.useState<string[]>([]);
    const [selectedDays, setSelectedDays] = React.useState<string[]>([]);
    const [startTime, setStartTime] = React.useState("09:00 AM");
    const [endTime, setEndTime] = React.useState("05:00 PM");

    React.useEffect(() => {
        if (barber) {
            setFormData({
                name: barber.name || "",
                email: barber.email || "",
                specialization: barber.specialization || "",
                experience: String(barber.experience ?? ""),
                bio: barber.bio || "",
                status: (barber.status === "inactive" || barber.status === "on_leave"
                    ? barber.status
                    : "active") as "active" | "inactive" | "on_leave",
            });
            setSelectedServiceIds(barber.services ? [...barber.services] : []);
            const wh = parseBarberWorkingHoursForForm(barber.workingHours);
            setSelectedDays(wh.selectedDays);
            setStartTime(wh.startTime);
            setEndTime(wh.endTime);
        }
    }, [barber]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const toggleService = (serviceId: string) => {
        setSelectedServiceIds((prev) =>
            prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId],
        );
    };

    const toggleWorkingDay = (day: string) => {
        setSelectedDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
        );
    };

    const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        await uploadGalleryAsync({ id: barberId, file });
    };

    const handleRemoveGalleryImage = async (imageKey: string) => {
        await removeGalleryAsync({ id: barberId, imageKey });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedDays.length === 0) {
            toast.error(t("barberProfile.selectWorkingDayError"));
            return;
        }
        const updateData: Record<string, unknown> = {
            name: formData.name,
            email: formData.email,
            specialization: formData.specialization,
            bio: formData.bio,
            status: formData.status,
            branchId: branchId,
            services: selectedServiceIds,
            workingHours: buildBarberWorkingHoursPayload(selectedDays, startTime, endTime),
        };

        if (formData.experience.trim()) {
            updateData.experience = formData.experience.trim();
        }

        try {
            if (selectedAvatarFile) {
                await barberService.uploadAvatar(barberId, selectedAvatarFile);
            }
            await updateBarberAsync({ id: barberId, data: updateData });
            router.push(`/branch/${branchId}/barbers/${barberId}`);
        } catch {
            // Toasts handled by axios / useUpdateBarber
        }
    };

    if (isLoading) {
        return <div className="p-10 text-center">{t("barberProfile.loadingDetails")}</div>;
    }

    const galleryBusy = isUploadingGallery || isRemovingGallery;

    return (
        <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto pb-10">
            <PageBreadcrumb
                pageTitle={t("barberProfile.editTitle")}
                subtitle={t("barberProfile.editSubtitle")}
                items={[
                    branchHomeSegment(branchId, branchName),
                    { label: t("barberProfile.backBarbers"), href: `/branch/${branchId}/barbers` },
                ]}
            />

            <form onSubmit={handleSubmit}>
                <ComponentCard title={t("barberProfile.barberInformation")}>
                    <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-2 border-b border-gray-100 dark:border-gray-800">
                            <div className="relative w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm dark:border-gray-800 flex-shrink-0">
                                {avatarPreview ? (
                                    <Image
                                        src={avatarPreview}
                                        alt={formData.name ? `Photo preview for ${formData.name}` : "Photo preview"}
                                        fill
                                        className="object-cover object-center"
                                        unoptimized
                                    />
                                ) : barber ? (
                                    <BarberAvatar
                                        avatar={barber.avatar}
                                        name={barber.name}
                                        size="lg"
                                        status={barber.status}
                                    />
                                ) : null}
                                <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                                    <PhotoIcon className="w-6 h-6 text-white" />
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleAvatarChange}
                                    />
                                </label>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">{t("barberProfile.profilePicture")}</h3>
                                <p className="text-xs text-gray-500 mt-1">{t("barberProfile.profilePictureHint")}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div>
                                <Label>{t("barberProfile.fullName")}</Label>
                                <Input
                                    type="text"
                                    name="name"
                                    placeholder={t("barberProfile.enterBarberName")}
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <Label>{t("barberProfile.email")}</Label>
                                <Input
                                    type="email"
                                    name="email"
                                    placeholder={t("barberProfile.enterEmailAddress")}
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div>
                                <Label>{t("barberProfile.specialization")}</Label>
                                <Input
                                    type="text"
                                    name="specialization"
                                    placeholder={t("barberProfile.specializationPlaceholder")}
                                    value={formData.specialization}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <Label>{t("barberProfile.experienceYears")}</Label>
                                <Input
                                    type="number"
                                    name="experience"
                                    placeholder={t("barberProfile.yearsPlaceholder")}
                                    value={formData.experience}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <Label>{t("barberProfile.status")}</Label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                            >
                                <option value="active">{t("barbersPage.active")}</option>
                                <option value="inactive">{t("barbersPage.inactive")}</option>
                                <option value="on_leave">{t("barberProfile.onLeave")}</option>
                            </select>
                        </div>

                        <div>
                            <Label>{t("barberProfile.bio")}</Label>
                            <textarea
                                name="bio"
                                placeholder={t("barberProfile.bioPlaceholder")}
                                value={formData.bio}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none"
                            />
                        </div>

                        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-6">
                            <div>
                                <p className="text-sm font-bold text-gray-800 dark:text-white mb-1">
                                    {t("barberProfile.availableWeekDaysTime")}
                                </p>
                                <p className="text-xs text-gray-500 mb-3">
                                    {t("barberProfile.availableWeekDaysHint")}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {BARBER_WEEK_DAYS.map((day) => {
                                        const isOn = selectedDays.includes(day);
                                        return (
                                            <button
                                                key={day}
                                                type="button"
                                                onClick={() => toggleWorkingDay(day)}
                                                className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-all ${
                                                    isOn
                                                        ? "bg-brand-500 text-white border-brand-500 shadow-sm"
                                                        : "bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-brand-300 dark:hover:border-brand-500/50"
                                                }`}
                                            >
                                                {day}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <p className="text-sm font-bold text-gray-800 dark:text-white mb-3">{t("barberProfile.selectYourTime")}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                    <div className="w-full min-w-0">
                                        <Label>{t("barberProfile.startTime")}</Label>
                                        <TimePicker
                                            value={startTime}
                                            onChange={setStartTime}
                                            placeholder="09:00 AM"
                                        />
                                    </div>
                                    <div className="w-full min-w-0">
                                        <Label>{t("barberProfile.endTime")}</Label>
                                        <TimePicker
                                            value={endTime}
                                            onChange={setEndTime}
                                            placeholder="05:00 PM"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                            <Label>{t("barberProfile.servicesExpertise")}</Label>
                            <p className="text-xs text-gray-500 mb-3">
                                {t("barberProfile.servicesExpertiseHint")}
                            </p>
                            {branchServices && branchServices.length > 0 ? (
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-1 rounded-xl border border-gray-100 dark:border-gray-800 p-3 bg-gray-50/50 dark:bg-white/[0.02]">
                                    {branchServices.map((s) => (
                                        <label
                                            key={s.id}
                                            className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white dark:hover:bg-white/5 transition-colors"
                                        >
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                                                checked={selectedServiceIds.includes(s.id)}
                                                onChange={() => toggleService(s.id)}
                                            />
                                            <span className="text-sm text-gray-800 dark:text-gray-200 flex-1">{s.name}</span>
                                            {s.duration != null && (
                                                <span className="text-xs text-gray-400">{t("barberProfile.minShort", { value: s.duration })}</span>
                                            )}
                                        </label>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 italic">{t("barberProfile.noBranchServices")}</p>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button type="submit" loading={isPending}>
                                {isPending ? t("barberProfile.saving") : t("barberProfile.saveChanges")}
                            </Button>
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5 transition-colors"
                            >
                                {t("barberProfile.cancel")}
                            </button>
                        </div>
                    </div>
                </ComponentCard>
            </form>

            <ComponentCard title={t("barberProfile.workGalleryEdit")}>
                <p className="text-xs text-gray-500 mb-4">
                    {t("barberProfile.workGalleryEditHint")}
                </p>
                <div className="flex flex-wrap items-center gap-3 mb-6">
                    <label
                        className={`inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors ${galleryBusy ? "opacity-50 pointer-events-none" : ""}`}
                    >
                        <Plus size={18} />
                        {t("barberProfile.addImage")}
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            disabled={galleryBusy}
                            onChange={handleGalleryFile}
                        />
                    </label>
                    {isUploadingGallery && (
                        <span className="text-xs text-gray-400">{t("barberProfile.uploading")}</span>
                    )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {barber?.gallery?.map((img: string) => (
                        <div
                            key={img}
                            className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 relative group"
                        >
                            <SignedImage
                                src={img}
                                alt="Gallery"
                                fill
                                className="object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveGalleryImage(img)}
                                disabled={galleryBusy}
                                className="absolute top-2 right-2 p-2 rounded-lg bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-40 shadow-lg"
                                title={t("barberProfile.removeImage")}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {(!barber?.gallery || barber.gallery.length === 0) && (
                        <div className="col-span-full py-10 text-center bg-gray-50 rounded-xl dark:bg-white/5 border border-dashed border-gray-200 dark:border-gray-800">
                            <PhotoIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                            <p className="text-xs text-gray-400">{t("barberProfile.noGalleryImagesEdit")}</p>
                        </div>
                    )}
                </div>
            </ComponentCard>
        </div>
    );
}
