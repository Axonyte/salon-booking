import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
    const [bookingData, setBookingData] = useState({
        salonId: null,
        branchId: null,
        barberId: null,
        selectedServices: [],
        selectedDate: null,
        selectedTime: null,
        salonName: '',
        barberName: '',
    });

    const setSalon = (id, name, branchId) => {
        setBookingData(prev => ({
            ...prev,
            salonId: id,
            salonName: name,
            branchId: branchId || prev.branchId, // Keep existing branch if not provided
        }));
    };

    const setBranch = (id) => {
        setBookingData(prev => ({
            ...prev,
            branchId: id,
        }));
    };

    const setBarber = (id, name) => {
        setBookingData(prev => ({
            ...prev,
            barberId: id,
            barberName: name,
        }));
    };

    const setServices = (services) => {
        setBookingData(prev => ({
            ...prev,
            selectedServices: services,
        }));
    };

    const setDateTime = (date, time) => {
        setBookingData(prev => ({
            ...prev,
            selectedDate: date,
            selectedTime: time,
        }));
    };

    const resetBooking = () => {
        setBookingData({
            salonId: null,
            branchId: null,
            barberId: null,
            selectedServices: [],
            selectedDate: null,
            selectedTime: null,
            salonName: '',
            barberName: '',
        });
    };

    const updateBookingData = (data) => {
        setBookingData(prev => ({
            ...prev,
            ...data
        }));
    };

    const value = {
        bookingData,
        setSalon,
        setBranch,
        setBarber,
        setServices,
        setDateTime,
        updateBookingData,
        resetBooking,
    };

    return (
        <BookingContext.Provider value={value}>
            {children}
        </BookingContext.Provider>
    );
};

export const useAppBooking = () => {
    const context = useContext(BookingContext);
    if (!context) {
        throw new Error('useAppBooking must be used within a BookingProvider');
    }
    return context;
};

export default BookingContext;
