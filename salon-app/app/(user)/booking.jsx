import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useAppBooking } from '../../src/context/BookingContext';

const { width } = Dimensions.get('window');
const GAP = 12;
const BOX_WIDTH = (width - 40 - (3 * GAP)) / 4;

const Booking = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { setDateTime } = useAppBooking();
    const insets = useSafeAreaInsets();
    const serviceCount = parseInt(params.serviceCount || '1');

    const [selectedDate, setSelectedDate] = useState('Sep 10');
    const [selectedTimes, setSelectedTimes] = useState(['10:00 AM']);
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);

    const dates = [
        { day: 'TUE', date: 'Sep 9', duration: '40 mins' },
        { day: 'TUE', date: 'Sep 10', duration: '40 mins' },
        { day: 'THU', date: 'Sep 11', duration: '40 mins' },
    ];

    const timeSlots = [
        '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'
    ];

    const unavailableSlots = ['9:00 AM', '9:30 AM', '11:30 AM'];

    const toggleTimeSlot = (time) => {
        if (selectedTimes.includes(time)) {
            setSelectedTimes(selectedTimes.filter(t => t !== time));
        } else {
            if (selectedTimes.length < serviceCount) {
                setSelectedTimes([...selectedTimes, time]);
            }
        }
    };

    const renderCalendar = () => {
        const months = [
            { name: 'September 2024', days: 30, offset: 0 },
            { name: 'October 2024', days: 31, offset: 2 }
        ];

        return (
            <Modal
                visible={isCalendarVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsCalendarVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalBlur}
                        activeOpacity={1}
                        onPress={() => setIsCalendarVisible(false)}
                    />
                    <View style={styles.calendarSheet}>
                        <View style={styles.sheetHeader}>
                            <View style={styles.dragHandle} />
                        </View>
                        <View style={styles.daysHeader}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <Text key={d} style={styles.dayLabel}>{d}</Text>
                            ))}
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {months.map((month, mIdx) => (
                                <View key={mIdx} style={styles.monthContainer}>
                                    <View style={styles.monthHeaderRow}>
                                        <Text style={styles.monthTitle}>{month.name}</Text>
                                        <View style={styles.monthLine} />
                                    </View>
                                    <View style={styles.calendarGrid}>
                                        {[...Array(month.offset)].map((_, i) => <View key={`empty-${i}`} style={styles.calendarDay} />)}
                                        {[...Array(month.days)].map((_, i) => (
                                            <TouchableOpacity
                                                key={i + 1}
                                                style={[
                                                    styles.calendarDay,
                                                    selectedDate === `Sep ${i + 1}` && styles.selectedCalendarDay
                                                ]}
                                                onPress={() => {
                                                    setSelectedDate(`Sep ${i + 1}`);
                                                    setIsCalendarVisible(false);
                                                }}
                                            >
                                                <Text style={[
                                                    styles.calendarDayText,
                                                    selectedDate === `Sep ${i + 1}` && styles.selectedCalendarDayText,
                                                    (i + 1 < 8 && mIdx === 0) && styles.pastDayText
                                                ]}>
                                                    {i + 1}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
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
                    <TouchableOpacity
                        style={styles.pickDateCard}
                        onPress={() => setIsCalendarVisible(true)}
                    >
                        <Ionicons name="calendar-outline" size={BOX_WIDTH * 0.4} color={colors.black} />
                        <Text style={styles.pickDateText}>Pick a Date</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Select Time</Text>
                <View style={styles.timeSlotsContainer}>
                    {timeSlots.map((time, index) => {
                        const isUnavailable = unavailableSlots.includes(time);
                        const isSelected = selectedTimes.includes(time);
                        return (
                            <TouchableOpacity
                                key={index}
                                disabled={isUnavailable}
                                style={[
                                    styles.timeSlot,
                                    isUnavailable && styles.unavailableTimeSlot,
                                    isSelected && styles.selectedTimeSlot
                                ]}
                                onPress={() => toggleTimeSlot(time)}
                            >
                                <Text style={[
                                    styles.timeText,
                                    isUnavailable && styles.unavailableTimeText,
                                    isSelected && styles.selectedTimeText
                                ]}>
                                    {time}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <TouchableOpacity
                    style={[
                        styles.appointmentButton,
                        selectedTimes.length < serviceCount && { opacity: 0.6 }
                    ]}
                    onPress={() => {
                        setDateTime(selectedDate, selectedTimes);
                        router.push('/booking-summary');
                    }}
                    disabled={selectedTimes.length < serviceCount}
                >
                    <Text style={styles.appointmentButtonText}>
                        {selectedTimes.length < serviceCount
                            ? `Select ${serviceCount - selectedTimes.length} more slot${serviceCount - selectedTimes.length > 1 ? 's' : ''}`
                            : 'Appointment'
                        }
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
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginTop: 25,
        marginBottom: 20,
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
        marginTop: 10,
    },
    timeSlot: {
        paddingVertical: 18,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#EBEBEB',
        marginBottom: 15,
        alignItems: 'center',
    },
    selectedTimeSlot: {
        borderColor: '#00BFA5',
        backgroundColor: '#F0FFF4',
    },
    unavailableTimeSlot: {
        borderWidth: 0,
        backgroundColor: 'transparent',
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
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBlur: {
        flex: 1,
    },
    calendarSheet: {
        backgroundColor: colors.white,
        borderRadius: 25,
        paddingBottom: 20,
        maxHeight: '85%',
        width: '90%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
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


