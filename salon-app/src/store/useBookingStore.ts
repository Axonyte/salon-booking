import { create } from 'zustand';

// Types matching the booking schema from salon-service
export interface BookingService {
    serviceId: string;
    name: string;
    price: number;
    durationMinutes: number;
}

export interface TimeSlot {
    start: string;
    end: string;
    totalDuration: number;
}

export interface Salon {
    id: string;
    name: string;
    branchId?: string;
    address?: string;
    image?: string;
    rating?: number;
    reviews?: number;
    reviewsCount?: number;
}

export interface Barber {
    id: string;
    name: string;
    avatar?: string;
    image?: string;
    specialization?: string;
    role?: string;
    bio?: string;
    experience?: string;
    yearsOfExperience?: number;
    rating?: number;
    averageRating?: number;
    services?: string[];
}

export interface SelectedService {
    id: string;
    name: string;
    price: number;
    duration: number; // in minutes
    category?: string;
}

export interface BookingState {
    // Core booking fields matching the booking schema
    salon: Salon | null;
    branchId: string | null;
    barber: Barber | null;
    selectedServices: SelectedService[];
    selectedDate: string | null; // ISO date string
    selectedTime: TimeSlot | null;
    notes: string;
}

export interface BookingActions {
    setSalon: (salonData: Salon) => void;
    setBranchId: (branchId: string) => void;
    setBarber: (barberData: Barber) => void;
    setSelectedServices: (services: SelectedService[]) => void;
    setDateTime: (date: string, time: TimeSlot) => void;
    setNotes: (notes: string) => void;
    resetBooking: () => void;
}

const initialState: BookingState = {
    salon: null,
    branchId: null,
    barber: null,
    selectedServices: [],
    selectedDate: null,
    selectedTime: null,
    notes: ''
};

const useBookingStore = create<BookingState & BookingActions>((set) => ({
    ...initialState,

    setSalon: (salonData) => set({
        salon: salonData,
        branchId: salonData.branchId || salonData.id,
        // Clear dependent state when salon changes
        barber: null,
        selectedServices: [],
        selectedDate: null,
        selectedTime: null
    }),

    setBranchId: (branchId) => set({
        branchId
    }),

    setBarber: (barberData) => set({
        barber: barberData,
        // Clear dependent state when barber changes
        selectedServices: [],
        selectedDate: null,
        selectedTime: null
    }),

    setSelectedServices: (services) => set({
        selectedServices: services
    }),

    setDateTime: (date, time) => set({
        selectedDate: date,
        selectedTime: time
    }),

    setNotes: (notes) => set({ notes }),

    resetBooking: () => set(initialState)
}));

export default useBookingStore;
