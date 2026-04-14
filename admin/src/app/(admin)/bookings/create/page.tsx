"use client";
import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import {
    User,
    MapPin,
    Scissors,
    Calendar as CalendarIcon,
    Clock,
    ChevronRight,
    ChevronLeft,
    Search,
    CheckCircle2,
    Info
} from "lucide-react";
import { useBranches } from "@/hooks/useBranches";
import { useServices } from "@/hooks/api/useServiceQueries";
import { useBarbers, useBarberAvailability } from "@/hooks/api/useBarberQueries";
import { useCustomers } from "@/hooks/api/useCustomerQueries";
import { useCreateBooking } from "@/hooks/api/useBookingQueries";
import { toast } from "react-hot-toast";
import Badge from "@/components/ui/badge/Badge";
import { useI18n } from "@/i18n/I18nProvider";

// Utils for time calculation (similar to mobile app)
const SLOT_INTERVAL = 15;
const START_MIN = 12 * 60; // 12:00 PM
const END_MIN = 20 * 60;   // 8:00 PM

const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

const validateEmail = (email: string) => {
    return String(email)
        .toLowerCase()
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
};

const minutesToTimeString = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

function CreateBookingContent() {
    const { t } = useI18n();
    const router = useRouter();
    const searchParams = useSearchParams();
    const prefilledEmail = searchParams.get("email") || "";

    const [step, setStep] = useState(1);
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const [customerSearch, setCustomerSearch] = useState(prefilledEmail);

    // Derived state for search validity
    const isSearchValid = useMemo(() => validateEmail(customerSearch), [customerSearch]);

    const [selectedBranch, setSelectedBranch] = useState("");
    const [selectedServices, setSelectedServices] = useState<any[]>([]);
    const [selectedBarber, setSelectedBarber] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
    const [notes, setNotes] = useState("");
    const dateInputRef = useRef<HTMLInputElement>(null);

    // Queries
    const { data: customers = [], isLoading: isLoadingCustomers } = useCustomers(isSearchValid ? { email: customerSearch } : undefined);
    const { data: branches = [] } = useBranches();
    const { data: services = [] } = useServices(selectedBranch);
    const { data: barbers = [] } = useBarbers(selectedBranch);

    const today = new Date().toISOString().split('T')[0];
    const { data: availability = [], isLoading: isLoadingAvailability } = useBarberAvailability(selectedBarber, {
        date: selectedDate || today
    });

    const createBookingMutation = useCreateBooking();

    // Reset pre-filled email into search if it exists
    useEffect(() => {
        if (prefilledEmail) {
            setCustomerSearch(prefilledEmail);
        }
    }, [prefilledEmail]);


    // Total Duration & Price
    const totalDuration = useMemo(() => {
        return selectedServices.reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
    }, [selectedServices]);

    const totalPrice = useMemo(() => {
        return selectedServices.reduce((sum, s) => sum + (s.price || 0), 0);
    }, [selectedServices]);

    // Time Slots Generation
    const allTimeSlots = useMemo(() => {
        const slots = [];
        for (let min = START_MIN; min < END_MIN; min += SLOT_INTERVAL) {
            slots.push(minutesToTimeString(min));
        }
        return slots;
    }, []);

    const isSlotAvailable = (time: string) => {
        const slotStartMin = timeToMinutes(time);
        const slotEndMin = slotStartMin + totalDuration;

        if (slotEndMin > END_MIN) return false;

        // Check against existing bookings
        for (const booking of availability) {
            const bStart = timeToMinutes(booking.startTime);
            const bEnd = timeToMinutes(booking.endTime);
            if (slotStartMin < bEnd && slotEndMin > bStart) return false;
        }

        return true;
    };

    const handleNext = () => {
        if (step === 1 && !selectedCustomer) {
            toast.error(t("createBooking.selectCustomerError"));
            return;
        }
        if (step === 2 && !selectedBranch) {
            toast.error(t("createBooking.selectBranchError"));
            return;
        }
        if (step === 3 && !selectedBarber) {
            toast.error(t("createBooking.selectBarberError"));
            return;
        }
        if (step === 4 && selectedServices.length === 0) {
            toast.error(t("createBooking.selectServiceError"));
            return;
        }
        setStep(step + 1);
    };

    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        if (!selectedTimeSlot) {
            toast.error(t("createBooking.selectTimeSlotError"));
            return;
        }

        const bookingData = {
            customerId: selectedCustomer.id || selectedCustomer._id,
            branchId: selectedBranch,
            barberId: selectedBarber,
            services: selectedServices.map(s => ({
                serviceId: s.id || s._id,
                name: s.name,
                price: s.price,
                durationMinutes: Number(s.duration)
            })),
            bookingDate: selectedDate,
            startTime: selectedTimeSlot,
            endTime: minutesToTimeString(timeToMinutes(selectedTimeSlot) + totalDuration),
            totalDuration,
            notes,
            status: 'confirmed'
        };

        try {
            await createBookingMutation.mutateAsync(bookingData);
            router.push('/bookings');
        } catch (error) {
            // Error is handled by mutation hook
        }
    };

    const renderStepIndicators = () => (
        <div className="flex items-center justify-between mb-8 max-w-2xl mx-auto">
            {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className="flex items-center">
                    <div className={`
                        flex items-center justify-center w-10 h-10 rounded-full font-bold transition-all
                        ${step >= s ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}
                        ${step === s ? 'ring-4 ring-brand-500/10' : ''}
                    `}>
                        {step > s ? <CheckCircle2 size={18} /> : s}
                    </div>
                    {s < 5 && (
                        <div className={`w-12 h-1 mx-2 rounded ${step > s ? 'bg-brand-500' : 'bg-gray-100 dark:bg-gray-800'}`} />
                    )}
                </div>
            ))}
        </div>
    );

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6">
            <PageBreadcrumb
            pageTitle={t("createBooking.title")}
            items={[{ label: t("createBooking.bookingsLabel"), href: "/bookings" }]}
        />

            <div className="mt-8">
                {renderStepIndicators()}

                <div className="bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-gray-800 p-8 shadow-2xl shadow-gray-200/50 dark:shadow-none min-h-[500px] flex flex-col">
                    {/* Step 1: Customer */}
                    {step === 1 && (
                        <div className="space-y-6 flex-1 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.step1Title")}</h3>
                                <p className="text-gray-500">{t("createBooking.step1Subtitle")}</p>
                            </div>

                            <div className="relative max-w-md mx-auto">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <Input
                                    className="pl-12 h-14 text-lg rounded-2xl border-gray-200 focus:ring-brand-500"
                                    placeholder="customer@example.com"
                                    value={customerSearch}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomerSearch(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 max-w-2xl mx-auto mt-8">
                                {!isSearchValid && customerSearch.length > 0 && (
                                    <div className="text-center py-6 text-gray-400 text-sm">
                                        {t("createBooking.enterValidEmail")}
                                    </div>
                                )}
                                {isSearchValid && isLoadingCustomers ? (
                                    <div className="text-center py-10 animate-pulse text-gray-400">{t("createBooking.searchingCustomers")}</div>
                                ) : isSearchValid && customers.length > 0 ? (
                                    customers.map((c: any) => (
                                        <button
                                            key={c.id || c._id}
                                            onClick={() => setSelectedCustomer(c)}
                                            className={`
                                                flex items-center p-5 rounded-2xl border-2 transition-all text-left
                                                ${selectedCustomer && (selectedCustomer.id === c.id || selectedCustomer._id === c._id) ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-900'}
                                            `}
                                        >
                                            <div className="h-12 w-12 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xl mr-4 uppercase">
                                                {c.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-900 dark:text-white capitalize">{c.name}</div>
                                                <div className="text-sm text-gray-500">{c.email}</div>
                                            </div>
                                            {selectedCustomer && (selectedCustomer.id === c.id || selectedCustomer._id === c._id) && <CheckCircle2 className="ml-auto text-brand-500" />}
                                        </button>
                                    ))
                                ) : isSearchValid ? (
                                    <div className="text-center py-10 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                                        <Info className="mx-auto mb-2 text-gray-400" size={32} />
                                        <p className="text-gray-500">{t("createBooking.noCustomerFound")}</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/20 rounded-3xl border border-dashed border-gray-100 dark:border-gray-800">
                                        <User size={48} className="mx-auto mb-4 text-gray-200 dark:text-gray-700" />
                                        <p className="text-gray-400 font-medium">{t("createBooking.enterValidEmailHint")}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Step 2: Branch */}
                    {step === 2 && (
                        <div className="space-y-6 flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.step2Title")}</h3>
                                <p className="text-gray-500">{t("createBooking.step2Subtitle")}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                                {branches.map((b: any) => (
                                    <button
                                        key={b.id}
                                        onClick={() => setSelectedBranch(b.id)}
                                        className={`
                                            flex flex-col p-6 rounded-2xl border-2 transition-all text-left group
                                            ${selectedBranch === b.id ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-900'}
                                        `}
                                    >
                                        <div className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-400 group-hover:text-brand-500 mb-4 flex items-center justify-center transition-colors">
                                            <MapPin size={20} />
                                        </div>
                                        <div className="font-bold text-lg text-gray-900 dark:text-white">{b.name}</div>
                                        <div className="text-sm text-gray-500 line-clamp-1">{b.address}</div>
                                        {selectedBranch === b.id && <CheckCircle2 className="mt-4 text-brand-500 self-end" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Barber */}
                    {step === 3 && (
                        <div className="space-y-6 flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.step3Title")}</h3>
                                <p className="text-gray-500">{t("createBooking.step3Subtitle")}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                                {barbers.map((b: any) => (
                                    <button
                                        key={b.id}
                                        onClick={() => setSelectedBarber(b.id)}
                                        className={`
                                            flex flex-col items-center p-8 rounded-2xl border-2 transition-all text-center
                                            ${selectedBarber === b.id ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-900'}
                                        `}
                                    >
                                        <div className="h-24 w-24 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-3xl mb-4 shadow-inner uppercase">
                                            {b.name.charAt(0)}
                                        </div>
                                        <div className="font-bold text-xl text-gray-900 dark:text-white capitalize">{b.name}</div>
                                        <div className="text-sm text-gray-500 mb-4">{b.specialization || t("createBooking.expertStylist")}</div>
                                        {selectedBarber === b.id && <Badge color="primary">{t("createBooking.selected")}</Badge>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Services */}
                    {step === 4 && (
                        <div className="space-y-6 flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.step4Title")}</h3>
                                <p className="text-gray-500">{t("createBooking.step4Subtitle")}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto">
                                {services.map((s: any) => {
                                    const isSelected = selectedServices.some(item => item.id === s.id);
                                    return (
                                        <button
                                            key={s.id}
                                            onClick={() => {
                                                if (isSelected) {
                                                    setSelectedServices(selectedServices.filter(item => item.id !== s.id));
                                                } else {
                                                    setSelectedServices([...selectedServices, s]);
                                                }
                                            }}
                                            className={`
                                                flex items-center p-5 rounded-2xl border-2 transition-all text-left
                                                ${isSelected ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-900'}
                                            `}
                                        >
                                            <div className="h-12 w-12 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center mr-4">
                                                <Scissors size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-bold text-gray-900 dark:text-white">{s.name}</div>
                                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                                    <span>{s.duration} mins</span>
                                                    <span>•</span>
                                                    <span className="font-bold text-brand-600">{s.price}</span>
                                                </div>
                                            </div>
                                            {isSelected && <CheckCircle2 className="text-brand-500" />}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-auto pt-8 border-t dark:border-gray-800">
                                <div className="flex items-center justify-between max-w-lg mx-auto bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl">
                                    <div className="text-gray-500 font-medium">{t("createBooking.totalServices", { count: selectedServices.length })}</div>
                                    <div className="text-right">
                                        <div className="text-lg font-black text-brand-600">{totalPrice}</div>
                                        <div className="text-sm text-gray-500 font-medium">{totalDuration} mins</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Date & Time */}
                    {step === 5 && (
                        <div className="space-y-8 flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-4">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.step5Title")}</h3>
                                <p className="text-gray-500">{t("createBooking.step5Subtitle")}</p>
                            </div>

                            <div className="max-w-4xl mx-auto space-y-10">
                                {/* Date Selection */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between px-2">
                                        <Label className="text-lg font-bold">{t("createBooking.chooseDate")}</Label>
                                        <div className="relative">
                                            <input
                                                ref={dateInputRef}
                                                type="date"
                                                min={today}
                                                value={selectedDate}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                    setSelectedDate(e.target.value);
                                                    setSelectedTimeSlot(null);
                                                }}
                                                className="absolute invisible w-0 h-0"
                                            />
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    if (dateInputRef.current) {
                                                        try {
                                                            (dateInputRef.current as any).showPicker();
                                                        } catch (e) {
                                                            dateInputRef.current.click();
                                                        }
                                                    }
                                                }}
                                                startIcon={<CalendarIcon size={16} />}
                                                className="rounded-full border-gray-200 hover:bg-brand-50 hover:text-brand-600 hover:border-brand-200 transition-all font-semibold"
                                            >
                                                {t("createBooking.pickADate")}
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide -mx-2 px-2 mask-fade-right">
                                        {Array.from({ length: 7 }, (_, i) => {
                                            const d = new Date();
                                            d.setDate(d.getDate() + i);
                                            const isoStr = d.toISOString().split('T')[0];
                                            const isSelected = selectedDate === isoStr;
                                            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                                            const dateNum = d.getDate();
                                            const monthName = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();

                                            return (
                                                <button
                                                    key={isoStr}
                                                    onClick={() => {
                                                        setSelectedDate(isoStr);
                                                        setSelectedTimeSlot(null);
                                                    }}
                                                    className={`
                                                        flex-shrink-0 flex flex-col items-center justify-center w-24 h-28 rounded-3xl border-2 transition-all duration-300
                                                        ${isSelected ?
                                                            'border-brand-500 bg-brand-500 text-white shadow-xl shadow-brand-500/20 scale-105' :
                                                            'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-500 hover:border-brand-200 dark:hover:border-brand-900'}
                                                    `}
                                                >
                                                    <span className={`text-xs font-black mb-1 ${isSelected ? 'text-brand-100' : 'text-gray-400'}`}>
                                                        {dayName}
                                                    </span>
                                                    <span className="text-2xl font-black mb-1">
                                                        {dateNum}
                                                    </span>
                                                    <span className={`text-[10px] font-bold uppercase ${isSelected ? 'text-brand-100' : 'text-gray-400'}`}>
                                                        {monthName}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Time Selection */}
                                {selectedDate ? (
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-2 px-2">
                                            <div className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                                            <Label className="text-lg font-bold">{t("createBooking.availableSlots", { date: new Date(selectedDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long' }) })}</Label>
                                        </div>

                                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                            {allTimeSlots.map(time => {
                                                const available = isSlotAvailable(time);
                                                const isSelected = selectedTimeSlot === time;
                                                return (
                                                    <button
                                                        key={time}
                                                        disabled={!available}
                                                        onClick={() => setSelectedTimeSlot(time)}
                                                        className={`
                                                            py-4 rounded-2xl text-sm font-black transition-all border-2
                                                            ${!available ? 'bg-gray-50 dark:bg-gray-900 text-gray-300 dark:text-gray-700 border-transparent cursor-not-allowed opacity-40' :
                                                                isSelected ? 'bg-brand-500 text-white border-brand-500 shadow-xl shadow-brand-500/30 scale-105 z-10' :
                                                                    'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-100 dark:border-gray-800 hover:border-brand-500 hover:text-brand-500'}
                                                        `}
                                                    >
                                                        {time}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <div className="pt-8 px-2">
                                            <Label className="text-base font-bold mb-3 flex items-center gap-2">
                                                <span className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800">
                                                    <Info size={14} className="text-gray-500" />
                                                </span>
                                                {t("createBooking.additionalNotes")}
                                            </Label>
                                            <textarea
                                                className="w-full rounded-3xl border-2 border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 text-sm focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all outline-none min-h-[120px]"
                                                placeholder={t("createBooking.notesPlaceholder")}
                                                value={notes}
                                                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-24 bg-gray-50/50 dark:bg-gray-800/20 rounded-[40px] border-2 border-dashed border-gray-200 dark:border-gray-800">
                                        <div className="h-20 w-20 bg-white dark:bg-gray-900 rounded-3xl shadow-soft flex items-center justify-center mx-auto mb-6">
                                            <CalendarIcon size={32} className="text-brand-500" />
                                        </div>
                                        <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t("createBooking.noDateSelected")}</h4>
                                        <p className="text-gray-500 font-medium max-w-[240px] mx-auto text-sm">{t("createBooking.noDateSelectedDesc")}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="mt-auto pt-10 flex items-center justify-between border-t border-gray-100 dark:border-gray-800">
                        <Button
                            variant="outline"
                            onClick={step === 1 ? () => router.back() : handleBack}
                            startIcon={<ChevronLeft size={18} />}
                            className="px-8"
                        >
                            {step === 1 ? t("createBooking.cancel") : t("createBooking.back")}
                        </Button>

                        {step < 5 ? (
                            <Button
                                onClick={handleNext}
                                endIcon={<ChevronRight size={18} />}
                                className="px-8"
                            >
                                {t("createBooking.nextStep")}
                            </Button>
                        ) : (
                            <Button
                                onClick={handleSubmit}
                                loading={createBookingMutation.isPending}
                                startIcon={<CheckCircle2 size={18} />}
                                className="px-10 bg-brand-500 hover:bg-brand-600 shadow-xl shadow-brand-500/20"
                            >
                                {t("createBooking.confirmBooking")}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CreateBookingPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
            </div>
        }>
            <CreateBookingContent />
        </Suspense>
    );
}
