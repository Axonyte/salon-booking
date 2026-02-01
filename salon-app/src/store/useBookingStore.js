import { create } from 'zustand';

const useBookingStore = create((set) => ({
    // State
    salon: null,
    branchId: null,
    barber: null,
    selectedServices: [],
    selectedDate: null,
    selectedTime: null,
    notes: '',

    // Actions
    setSalon: (salonData) => set({
        salon: salonData,
        branchId: salonData.branchId || salonData.id,
        // Clear dependent state when salon changes
        barber: null,
        selectedServices: [],
        selectedDate: null,
        selectedTime: null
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

    resetBooking: () => set({
        salon: null,
        branchId: null,
        barber: null,
        selectedServices: [],
        selectedDate: null,
        selectedTime: null,
        notes: ''
    })
}));

export default useBookingStore;
