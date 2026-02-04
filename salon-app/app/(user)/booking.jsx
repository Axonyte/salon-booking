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
    minutesToTimeString,
    toNormalizedISO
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

    // 4. API Data - Fetching 90-day range for better availability check
    const todayStr = useMemo(() => {
        return toNormalizedISO(new Date());
    }, []);

    const farFutureStr = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 90);
        return toNormalizedISO(d);
    }, []);

    const { data: allBookings, isLoading: isBookingsLoading } = useBarberAvailability(
        barber?.id || '',
        undefined,
        todayStr,
        farFutureStr
    );

    // Helper to check if a specific date has any available slot for totalDuration
    const isDateAvailable = useCallback((dateStr, bookings) => {
        if (!bookings) return true;
        const startMin = 12 * 60; // 12:00 PM
        const endMin = 20 * 60;   // 8:00 PM

        // Filter bookings for this specific date
        const targetDate = new Date(dateStr);
        const dayBookings = bookings.filter(b => {
            const bDate = new Date(b.bookingDate);
            return bDate.getUTCFullYear() === targetDate.getUTCFullYear() &&
                bDate.getUTCMonth() === targetDate.getUTCMonth() &&
                bDate.getUTCDate() === targetDate.getUTCDate();
        });

        // Check if ANY slot can fit the duration
        for (let min = startMin; min <= endMin - totalDuration; min += SLOT_INTERVAL) {
            let conflict = false;
            for (const booking of dayBookings) {
                const bStart = timeToMinutes(booking.startTime);
                const bEnd = timeToMinutes(booking.endTime);
                if (min < bEnd && (min + totalDuration) > bStart) {
                    conflict = true;
                    break;
                }
            }
            if (!conflict) return true;
        }
        return false;
    }, [totalDuration, SLOT_INTERVAL]);

    const dates = useMemo(() => {
        const today = getToday();
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        return Array.from({ length: 3 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            const dateStr = formatDate(d);
            const isoStr = toNormalizedISO(d);

            return {
                day: days[d.getDay()],
                date: dateStr,
                duration: `${totalDuration} mins`,
                fullDate: d,
                isBlocked: !isDateAvailable(isoStr, allBookings)
            };
        });
    }, [totalDuration, allBookings, isDateAvailable]);

    // 2. State
    const [selectedDate, setSelectedDate] = useState(dates[0].date);
    const [selectedTime, setSelectedTime] = useState(null);
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);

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

    // Filter serverBookings for the selected date from the allBookings pool
    const serverBookings = useMemo(() => {
        if (!allBookings) return [];
        const targetDate = new Date(getParseableDate(selectedDate));
        return allBookings.filter(b => {
            const bDate = new Date(b.bookingDate);
            return bDate.getUTCFullYear() === targetDate.getUTCFullYear() &&
                bDate.getUTCMonth() === targetDate.getUTCMonth() &&
                bDate.getUTCDate() === targetDate.getUTCDate();
        });
    }, [allBookings, selectedDate]);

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
                allBookings={allBookings}
                isDateAvailable={isDateAvailable}
            />
        </SafeAreaView>
    );
};

export default Booking;


