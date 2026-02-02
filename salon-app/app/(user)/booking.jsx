import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Modal,
    PanResponder,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import useBookingStore from '../../src/store/useBookingStore';
import { useBarberAvailability } from '../../src/hooks/customer/useBarberAvailability';
import { useCustomerBranch } from '../../src/hooks/customer/useCustomerBranch';
import { ActivityIndicator } from 'react-native';

const { width } = Dimensions.get('window');
const GAP = 10;
const BOX_WIDTH = Math.floor((width - 40 - (3 * GAP)) / 4);

const Booking = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const serviceCount = parseInt(params.serviceCount || '1');

    const getToday = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    };

    const formatDate = (date) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getMonth()]} ${date.getDate()}`;
    };

    // Helper to get parseable date from display string (MMM D)
    const getParseableDate = (displayDate) => {
        const today = getToday();
        const [monthName, day] = displayDate.split(' ');
        const monthIndex = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(monthName);

        let year = today.getFullYear();
        // If selected month is earlier than current month, it might be next year (since we only look 90 days ahead)
        if (monthIndex < today.getMonth() && monthIndex >= 0) {
            year += 1;
        }

        // Create UTC midnight to ensure consistent date handling with backend
        const utcDate = new Date(Date.UTC(year, monthIndex, parseInt(day), 0, 0, 0, 0));
        return utcDate.toISOString();
    };

    const timeToMinutes = (time) => {
        if (!time) return 0;
        const amPmMatch = time.match(/^(\d{1,2}):(\d{1,2})\s(AM|PM)$/i);
        if (amPmMatch) {
            let [_, hoursStr, minutesStr, period] = amPmMatch;
            let hours = parseInt(hoursStr, 10);
            let minutes = parseInt(minutesStr, 10);
            if (period.toUpperCase() === "PM" && hours < 12) hours += 12;
            if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
            return hours * 60 + minutes;
        }
        return 0;
    };

    const generateDates = () => {
        const today = getToday();
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const list = [];
        for (let i = 0; i < 3; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            list.push({
                day: days[d.getDay()],
                date: formatDate(d),
                duration: '40 mins',
                fullDate: d
            });
        }
        return list;
    };

    const { barber, selectedServices, setDateTime, branchId } = useBookingStore();

    const dates = generateDates();
    const [selectedDate, setSelectedDate] = useState(dates[0].date);
    const [selectedTime, setSelectedTime] = useState(null);
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);

    // Calculate total duration in minutes
    const totalDuration = (selectedServices || []).reduce((sum, s) => {
        // Handle various duration formats (number or string like "30 Mins")
        const dur = typeof s.duration === 'string' ? parseInt(s.duration) : s.duration;
        return sum + (dur || 0);
    }, 0);

    const requiredSlots = Math.ceil(totalDuration / 30);

    // Fetch branch details for working hours
    const { data: branch } = useCustomerBranch(branchId);

    // Fetch barber's bookings for the selected date (all customers)
    const { data: serverBookings, isLoading: isBookingsLoading } = useBarberAvailability(
        barber?.id || '',
        getParseableDate(selectedDate)
    );

    console.log(serverBookings, getParseableDate(selectedDate), selectedDate)

    const getDayName = (displayDate) => {
        const d = new Date(getParseableDate(displayDate));
        return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
    };

    const generateTimeSlots = () => {
        const startMin = 12 * 60; // 12:00 PM
        const endMin = 20 * 60;   // 8:00 PM
        const slots = [];

        for (let min = startMin; min < endMin; min += 30) {
            const h = Math.floor(min / 60);
            const m = min % 60;
            const period = h >= 12 ? 'PM' : 'AM';
            const displayH = h % 12 || 12;
            const displayM = m === 0 ? '00' : m;
            slots.push(`${displayH}:${displayM} ${period}`);
        }
        return slots;
    };

    const timeSlots = generateTimeSlots();

    // Clear selected time when date changes
    useEffect(() => {
        setSelectedTime(null);
    }, [selectedDate]);
    const panY = useRef(new Animated.Value(600)).current;
    const backgroundOpacity = useRef(new Animated.Value(0)).current;

    const resetPan = () => {
        panY.setValue(600);
        backgroundOpacity.setValue(0);
    };

    const closeCalendar = () => {
        Animated.parallel([
            Animated.timing(panY, {
                toValue: 600,
                duration: 300,
                useNativeDriver: true
            }),
            Animated.timing(backgroundOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true
            })
        ]).start(() => {
            setIsCalendarVisible(false);
        });
    };

    const openCalendar = () => {
        setIsCalendarVisible(true);
        resetPan();
        Animated.parallel([
            Animated.spring(panY, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 10
            }),
            Animated.timing(backgroundOpacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true
            })
        ]).start();
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    panY.setValue(gestureState.dy);
                    // Dynamically reduce opacity based on drag
                    const newOpacity = 1 - (gestureState.dy / 300);
                    backgroundOpacity.setValue(Math.max(0, newOpacity));
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 120 || gestureState.vy > 0.5) {
                    closeCalendar();
                } else {
                    Animated.parallel([
                        Animated.spring(panY, {
                            toValue: 0,
                            useNativeDriver: true,
                        }),
                        Animated.spring(backgroundOpacity, {
                            toValue: 1,
                            useNativeDriver: true,
                        })
                    ]).start();
                }
            },
        })
    ).current;


    const getUnavailableSlots = () => {
        if (!serverBookings) return [];
        const blocked = [];
        serverBookings.forEach(booking => {
            const start = timeToMinutes(booking.startTime);
            const end = timeToMinutes(booking.endTime);
            timeSlots.forEach(slot => {
                const slotMinutes = timeToMinutes(slot);
                // Mark as unavailable if any part of the slot overlaps with a booking
                if (slotMinutes >= start && slotMinutes < end) {
                    blocked.push(slot);
                }
            });
        });
        return blocked;
    };

    const unavailableSlots = getUnavailableSlots();

    const isSlotSelectable = (timeIndex) => {
        // A slot is selectable if starting from here, all required slots are free
        for (let i = 0; i < requiredSlots; i++) {
            const nextSlot = timeSlots[timeIndex + i];
            // If we fall off the end of the day or find a booked slot
            if (!nextSlot || unavailableSlots.includes(nextSlot)) {
                return false;
            }
        }
        return true;
    };

    const isSlotInSelectedRange = (time) => {
        if (!selectedTime) return false;
        const startIndex = timeSlots.indexOf(selectedTime);
        const currentIndex = timeSlots.indexOf(time);
        return currentIndex >= startIndex && currentIndex < startIndex + requiredSlots;
    };

    const isSlotFirstInRange = (time) => selectedTime === time;
    const isSlotLastInRange = (time) => {
        if (!selectedTime) return false;
        const startIndex = timeSlots.indexOf(selectedTime);
        const currentIndex = timeSlots.indexOf(time);
        return currentIndex === startIndex + requiredSlots - 1;
    };

    const toggleTimeSlot = (time) => {
        const index = timeSlots.indexOf(time);
        if (isSlotSelectable(index)) {
            setSelectedTime(selectedTime === time ? null : time);
        }
    };

    const renderCalendar = () => {
        const today = getToday();
        const ninetyDaysLater = new Date(today);
        ninetyDaysLater.setDate(today.getDate() + 90);

        const generateMonths = () => {
            const monthsList = [];
            let current = new Date(today.getFullYear(), today.getMonth(), 1);

            while (current <= ninetyDaysLater) {
                const monthName = current.toLocaleString('default', { month: 'long' });
                const year = current.getFullYear();
                const daysInMonth = new Date(year, current.getMonth() + 1, 0).getDate();
                const offset = current.getDay();

                monthsList.push({
                    name: `${monthName} ${year}`,
                    month: current.getMonth(),
                    year: year,
                    days: daysInMonth,
                    offset: offset
                });
                current.setMonth(current.getMonth() + 1);
            }
            return monthsList;
        };

        const months = generateMonths();

        return (
            <Modal
                visible={isCalendarVisible}
                transparent
                animationType="none"
                onRequestClose={closeCalendar}
            >
                <View style={styles.modalOverlay}>
                    <Animated.View
                        style={[
                            styles.modalBlur,
                            { opacity: backgroundOpacity }
                        ]}
                    >
                        <TouchableOpacity
                            style={{ flex: 1 }}
                            activeOpacity={1}
                            onPress={closeCalendar}
                        />
                    </Animated.View>
                    <Animated.View
                        style={[
                            styles.calendarSheet,
                            {
                                transform: [{ translateY: panY }]
                            }
                        ]}
                        {...panResponder.panHandlers}
                    >
                        <View style={styles.sheetHeader}>
                            <View style={styles.dragHandle} />
                        </View>
                        <Text style={styles.bookingTitle}>Booking Detail</Text>
                        <View style={styles.barberInfo}>
                            <Image
                                source={{ uri: barber?.avatar || barber?.image || 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' }}
                                style={styles.barberAvatar}
                            />
                            <View>
                                <Text style={styles.barberName}>{barber?.name || 'Any Barber'}</Text>
                                <Text style={styles.barberRole}>{barber?.specialization || 'Professional Barber'}</Text>
                            </View>
                        </View>

                        {/* Services */}
                        <View style={styles.servicesList}>
                            {selectedServices.map((service, index) => (
                                <View key={index} style={styles.serviceItem}>
                                    <Text style={styles.serviceItemName}>{service.name}</Text>
                                    <Text style={styles.serviceItemPrice}>${service.price.toFixed(2)}</Text>
                                </View>
                            ))}
                        </View>
                        <View style={styles.daysHeader}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <Text key={d} style={styles.dayLabel}>{d}</Text>
                            ))}
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                            {months.map((month, mIdx) => (
                                <View key={mIdx} style={styles.monthContainer}>
                                    <View style={styles.monthHeaderRow}>
                                        <Text style={styles.monthTitle}>{month.name}</Text>
                                        <View style={styles.monthLine} />
                                    </View>
                                    <View style={styles.calendarGrid}>
                                        {[...Array(month.offset)].map((_, i) => <View key={`empty-${i}`} style={styles.calendarDay} />)}
                                        {[...Array(month.days)].map((_, i) => {
                                            const day = i + 1;
                                            const dateObj = new Date(month.year, month.month, day);
                                            const dateStr = formatDate(dateObj);
                                            const isSelected = selectedDate === dateStr;
                                            const isPast = dateObj < today;
                                            const isTooFar = dateObj > ninetyDaysLater;
                                            const isDisabled = isPast || isTooFar;

                                            return (
                                                <TouchableOpacity
                                                    key={day}
                                                    disabled={isDisabled}
                                                    style={[
                                                        styles.calendarDay,
                                                        isSelected && styles.selectedCalendarDay
                                                    ]}
                                                    onPress={() => {
                                                        setSelectedDate(dateStr);
                                                        closeCalendar();
                                                    }}
                                                >
                                                    <Text style={[
                                                        styles.calendarDayText,
                                                        isSelected && styles.selectedCalendarDayText,
                                                        isDisabled && styles.pastDayText
                                                    ]}>
                                                        {day}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Date and time</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.sectionTitle}>Select Date</Text>
                <View style={styles.datesContainer}>
                    {dates.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.dateCard,
                                selectedDate === item.date && styles.selectedDateCard
                            ]}
                            onPress={() => setSelectedDate(item.date)}
                        >
                            <Text style={[styles.dayText, selectedDate === item.date && styles.selectedDayText]}>{item.day}</Text>
                            <Text style={[styles.dateText, selectedDate === item.date && styles.selectedDateText]}>{item.date}</Text>
                            <Text style={[styles.durationText, selectedDate === item.date && styles.selectedDurationText]}>{item.duration}</Text>
                        </TouchableOpacity>
                    ))}
                    {(() => {
                        const isExternalDate = !dates.some(d => d.date === selectedDate);
                        return (
                            <TouchableOpacity
                                style={[
                                    styles.pickDateCard,
                                    isExternalDate && styles.selectedDateCard
                                ]}
                                onPress={openCalendar}
                            >
                                <Ionicons
                                    name={isExternalDate ? "calendar" : "calendar-outline"}
                                    size={BOX_WIDTH * (isExternalDate ? 0.35 : 0.4)}
                                    color={isExternalDate ? "#235AFF" : colors.black}
                                />
                                <Text style={[
                                    styles.pickDateText,
                                    isExternalDate && styles.selectedDateText
                                ]}>
                                    {isExternalDate ? selectedDate : 'Pick a Date'}
                                </Text>
                            </TouchableOpacity>
                        );
                    })()}
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Select Time ({totalDuration} Mins)</Text>
                    <Text style={styles.timeRangeText}>12:00 PM - 8:00 PM</Text>
                </View>

                {isBookingsLoading ? (
                    <View style={{ height: 200, justifyContent: 'center' }}>
                        <ActivityIndicator size="large" color="#235AFF" />
                    </View>
                ) : (
                    <View style={styles.timeSlotsContainer}>
                        {timeSlots.map((time) => {
                            const globalIndex = timeSlots.indexOf(time);
                            const isBusy = unavailableSlots.includes(time);
                            const isSelectable = isSlotSelectable(globalIndex);
                            const isSelected = isSlotInSelectedRange(time);
                            const isFirst = isSlotFirstInRange(time);
                            const isLast = isSlotLastInRange(time);

                            const isStartOfRow = globalIndex % 4 === 0;
                            const isEndOfRow = globalIndex % 4 === 3;

                            // Connect if: this is selected AND the next one is selected AND this isn't the end of row AND this isn't the last in range
                            const shouldConnectRight = isSelected && !isLast && !isEndOfRow;
                            // Connect if: this is selected AND the previous one is selected AND this isn't the start of row AND this isn't the first in range
                            const shouldConnectLeft = isSelected && !isFirst && !isStartOfRow;

                            // A slot is "disabled" for UI if it's busy OR it's not selectable for the required duration
                            const isUIDisabled = isBusy || (!isSelected && !isSelectable);

                            return (
                                <TouchableOpacity
                                    key={time}
                                    disabled={isUIDisabled}
                                    style={[
                                        styles.timeSlot,
                                        isEndOfRow && { marginRight: 0 },
                                        isBusy && styles.busyTimeSlot,
                                        isUIDisabled && !isBusy && styles.unavailableTimeSlot,
                                        isSelected && styles.selectedTimeSlot,
                                        shouldConnectRight && {
                                            width: BOX_WIDTH + GAP + 2, // Slightly overlap to hide border
                                            marginRight: -2,
                                            borderRightWidth: 0,
                                            borderTopRightRadius: 0,
                                            borderBottomRightRadius: 0,
                                            zIndex: 2,
                                        },
                                        shouldConnectLeft && {
                                            borderLeftWidth: 0,
                                            borderTopLeftRadius: 0,
                                            borderBottomLeftRadius: 0,
                                        }
                                    ]}
                                    onPress={() => toggleTimeSlot(time)}
                                >
                                    <Text style={[
                                        styles.timeText,
                                        isBusy && styles.busyTimeText,
                                        (isUIDisabled && !isBusy) && styles.unavailableTimeText,
                                        isSelected && styles.selectedTimeText
                                    ]}>
                                        {time}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <TouchableOpacity
                    style={[
                        styles.appointmentButton,
                        !selectedTime && { opacity: 0.6 }
                    ]}
                    onPress={() => {
                        // Calculate end time
                        const startIndex = timeSlots.indexOf(selectedTime);
                        const endIndex = startIndex + requiredSlots;
                        const endSlot = timeSlots[endIndex] || "8:00 PM"; // Fallback to closing time

                        // Use parseable date for consistency across the flow
                        const parseableDate = getParseableDate(selectedDate);

                        setDateTime(parseableDate, {
                            start: selectedTime,
                            end: endSlot,
                            totalDuration
                        });
                        router.push('/booking-summary');
                    }}
                    disabled={!selectedTime}
                >
                    <Text style={styles.appointmentButtonText}>
                        {!selectedTime ? 'Select Start Time' : 'Confirm Appointment'}
                    </Text>
                </TouchableOpacity>
            </View>

            {renderCalendar()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingHorizontal: 20,
        paddingVertical: 15,
        gap: 8
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 25,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    timeRangeText: {
        fontSize: 14,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    datesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dateCard: {
        width: BOX_WIDTH,
        paddingVertical: 15,
        borderRadius: 15,
        backgroundColor: '#F9F9F9',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    selectedDateCard: {
        backgroundColor: '#F0F4FF',
        borderColor: '#235AFF',
        borderWidth: 1.5,
    },
    dayText: {
        fontSize: 14,
        color: colors.secondary,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    selectedDayText: {
        color: '#235AFF',
    },
    dateText: {
        fontSize: 14,
        fontWeight: 'medium',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    selectedDateText: {
        color: '#235AFF',
    },
    durationText: {
        fontSize: 12,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    selectedDurationText: {
        color: '#8CA7FF',
    },
    pickDateCard: {
        width: BOX_WIDTH,
        paddingVertical: 15,
        borderRadius: 15,
        backgroundColor: '#F9F9F9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    pickDateText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginTop: 4,
        textAlign: 'center',
    },
    timeSlotsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    timeSlot: {
        width: BOX_WIDTH,
        height: 55,
        justifyContent: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        alignItems: 'center',
        backgroundColor: '#F9F9F9',
        marginRight: GAP,
        marginBottom: 12,
    },
    selectedTimeSlot: {
        borderColor: '#235AFF',
        backgroundColor: '#F0F4FF',
        borderWidth: 2,
        borderRadius: 12,
        zIndex: 1,
    },
    busyTimeSlot: {
        backgroundColor: '#FFF5F5',
        borderColor: '#FF5252',
        opacity: 0.8,
    },
    busyTimeText: {
        color: '#FF5252',
    },
    unavailableTimeSlot: {
        opacity: 0.5,
        backgroundColor: '#F9F9F9',
        borderColor: '#F0F0F0',
    },
    timeText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    selectedTimeText: {
        color: colors.black,
    },
    unavailableTimeText: {
        color: '#E0E0E0',
        fontWeight: '400',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    appointmentButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: "#235AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    appointmentButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBlur: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    calendarSheet: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingBottom: 20,
        height: '75%',
        width: '100%',
        position: 'absolute',
        bottom: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 20,
    },
    sheetHeader: {
        alignItems: 'center',
        paddingVertical: 15,
    },
    dragHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E0E0E0',
        borderRadius: 3,
    },
    daysHeader: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    dayLabel: {
        flex: 1,
        textAlign: 'center',
        fontSize: 13,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    monthContainer: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    monthHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    monthTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginRight: 15,
    },
    monthLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#F0F0F0',
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    calendarDay: {
        width: (width - 40) / 7,
        height: 45,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
    },
    selectedCalendarDay: {
        backgroundColor: '#235AFF',
        borderRadius: 10,
    },
    calendarDayText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    selectedCalendarDayText: {
        color: colors.white,
    },
    pastDayText: {
        color: '#E0E0E0',
    }
});

export default Booking;


