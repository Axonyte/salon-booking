import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Animated, PanResponder, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Constants & Store
import useBookingStore from '../../src/store/useBookingStore';
import { useBarberAvailability } from '../../src/hooks/customer/useBarberAvailability';

// Utils
import {
    getToday,
    formatDate,
    getParseableDate,
    timeToMinutes,
    minutesToTimeString
} from '../../src/utils/dateTime';

// Components
import BookingHeader from '../../src/components/booking/BookingHeader';
import DateSelection from '../../src/components/booking/DateSelection';
import TimeSelection from '../../src/components/booking/TimeSelection';
import BookingFooter from '../../src/components/booking/BookingFooter';
import CalendarModal from '../../src/components/booking/CalendarModal';
import { styles } from '../../src/components/booking/styles';

const Booking = () => {
    const router = useRouter();
    const { barber, selectedServices, setDateTime, branchId } = useBookingStore();

    // 1. Memoized Core Data
    const totalDuration = useMemo(() => {
        return (selectedServices || []).reduce((sum, s) => {
            const dur = typeof s.duration === 'string' ? parseInt(s.duration) : s.duration;
            return sum + (dur || 0);
        }, 0);
    }, [selectedServices]);

    const SLOT_INTERVAL = 15;

    const dates = useMemo(() => {
        const today = getToday();
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        return Array.from({ length: 3 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            return {
                day: days[d.getDay()],
                date: formatDate(d),
                duration: `${totalDuration} mins`,
                fullDate: d
            };
        });
    }, [totalDuration]);

    // 2. State
    const [selectedDate, setSelectedDate] = useState(dates[0].date);
    const [selectedTime, setSelectedTime] = useState(null);
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);

    // 3. API Data - Removed Unused Branch Fetching
    const { data: serverBookings, isLoading: isBookingsLoading } = useBarberAvailability(
        barber?.id || '',
        getParseableDate(selectedDate)
    );

    // 4. Memoized Time Slot Generation
    const timeSlots = useMemo(() => {
        const startMin = 12 * 60; // 12:00 PM
        const endMin = 20 * 60;   // 8:00 PM
        const slots = [];
        for (let min = startMin; min < endMin; min += SLOT_INTERVAL) {
            slots.push(minutesToTimeString(min));
        }
        return slots;
    }, []);

    // 5. Handlers & Logic (useMemo/useCallback)
    useEffect(() => { setSelectedTime(null); }, [selectedDate]);

    const isSlotSelectable = useCallback((timeIndex) => {
        if (!serverBookings) return true;
        const slotStartMin = timeToMinutes(timeSlots[timeIndex]);
        const slotEndMin = slotStartMin + totalDuration;

        for (const booking of serverBookings) {
            const bStart = timeToMinutes(booking.startTime);
            const bEnd = timeToMinutes(booking.endTime);
            if (slotStartMin < bEnd && slotEndMin > bStart) return false;
        }
        return slotEndMin <= 20 * 60;
    }, [serverBookings, timeSlots, totalDuration]);

    const toggleTimeSlot = useCallback((time) => {
        const index = timeSlots.indexOf(time);
        if (isSlotSelectable(index)) {
            setSelectedTime(prev => prev === time ? null : time);
        }
    }, [timeSlots, isSlotSelectable]);

    const isSlotBusy = useCallback((time) => {
        if (!serverBookings) return false;
        const slotMin = timeToMinutes(time);
        return serverBookings.some(b => {
            const bStart = timeToMinutes(b.startTime);
            const bEnd = timeToMinutes(b.endTime);
            return slotMin >= bStart && slotMin < bEnd;
        });
    }, [serverBookings]);

    const isSlotInSelectedRange = useCallback((time) => {
        if (!selectedTime) return false;
        const startMin = timeToMinutes(selectedTime);
        const currentMin = timeToMinutes(time);
        return currentMin >= startMin && currentMin < startMin + totalDuration;
    }, [selectedTime, totalDuration]);

    const isSlotFirstInRange = useCallback((t) => selectedTime === t, [selectedTime]);

    const isSlotLastInRange = useCallback((t) => {
        if (!selectedTime) return false;
        const startMin = timeToMinutes(selectedTime);
        const currentMin = timeToMinutes(t);
        return currentMin >= startMin + totalDuration - SLOT_INTERVAL && currentMin < startMin + totalDuration;
    }, [selectedTime, totalDuration, SLOT_INTERVAL]);

    // 6. Animation Logic (Calendar)
    const panY = useRef(new Animated.Value(600)).current;
    const backgroundOpacity = useRef(new Animated.Value(0)).current;

    const closeCalendar = () => {
        Animated.parallel([
            Animated.timing(panY, { toValue: 600, duration: 300, useNativeDriver: true }),
            Animated.timing(backgroundOpacity, { toValue: 0, duration: 300, useNativeDriver: true })
        ]).start(() => setIsCalendarVisible(false));
    };

    const openCalendar = () => {
        setIsCalendarVisible(true);
        panY.setValue(600);
        backgroundOpacity.setValue(0);
        Animated.parallel([
            Animated.spring(panY, { toValue: 0, useNativeDriver: true, tension: 50, friction: 10 }),
            Animated.timing(backgroundOpacity, { toValue: 1, duration: 300, useNativeDriver: true })
        ]).start();
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) {
                    panY.setValue(gs.dy);
                    backgroundOpacity.setValue(Math.max(0, 1 - (gs.dy / 300)));
                }
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dy > 120 || gs.vy > 0.5) closeCalendar();
                else {
                    Animated.parallel([
                        Animated.spring(panY, { toValue: 0, useNativeDriver: true }),
                        Animated.spring(backgroundOpacity, { toValue: 1, useNativeDriver: true })
                    ]).start();
                }
            },
        })
    ).current;

    const handleConfirm = () => {
        const startMin = timeToMinutes(selectedTime);
        const endMin = startMin + totalDuration;
        setDateTime(getParseableDate(selectedDate), {
            start: selectedTime,
            end: minutesToTimeString(endMin),
            totalDuration
        });
        router.push('/booking-summary');
    };

    return (
        <SafeAreaView style={styles.container}>
            <BookingHeader onBack={() => router.back()} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <DateSelection
                    dates={dates}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    onOpenCalendar={openCalendar}
                />

                <TimeSelection
                    timeSlots={timeSlots}
                    totalDuration={totalDuration}
                    selectedTime={selectedTime}
                    isBookingsLoading={isBookingsLoading}
                    isSlotBusy={isSlotBusy}
                    isSlotSelectable={isSlotSelectable}
                    isSlotInSelectedRange={isSlotInSelectedRange}
                    isSlotFirstInRange={isSlotFirstInRange}
                    isSlotLastInRange={isSlotLastInRange}
                    onToggleTimeSlot={toggleTimeSlot}
                />
            </ScrollView>

            <BookingFooter
                selectedTime={selectedTime}
                onConfirm={handleConfirm}
            />

            <CalendarModal
                visible={isCalendarVisible}
                onClose={closeCalendar}
                panY={panY}
                backgroundOpacity={backgroundOpacity}
                panResponder={panResponder}
                barber={barber}
                selectedServices={selectedServices}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
            />
        </SafeAreaView>
    );
};

export default Booking;


