import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../../../src/constants/colors';

const CalendarView = ({ visible, onClose }) => {
    const router = useRouter();
    const [selectedDates, setSelectedDates] = useState([10, 11, 12, 13, 18, 19, 20, 21]);

    const months = [
        { name: 'September 2024', days: 30, startDay: 0 }, // September starts on Sunday
        { name: 'October 2024', days: 31, startDay: 2 }, // October starts on Tuesday
    ];

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const renderCalendar = (month) => {
        const days = [];
        const totalCells = Math.ceil((month.days + month.startDay) / 7) * 7;

        // Add empty cells for days before month starts
        for (let i = 0; i < month.startDay; i++) {
            days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
        }

        // Add actual days
        for (let day = 1; day <= month.days; day++) {
            const isSelected = selectedDates.includes(day);
            days.push(
                <TouchableOpacity
                    key={day}
                    style={styles.dayCell}
                    onPress={() => {
                        if (isSelected) {
                            // Navigate to day view for selected dates
                            onClose();
                            setTimeout(() => {
                                router.push({
                                    pathname: '/barber/calendar-day-view',
                                    params: {
                                        day: day,
                                        month: month.name,
                                    }
                                });
                            }, 100);
                        }
                        // Don't allow toggling selection - dates are pre-selected
                    }}
                >
                    <View style={[styles.dayNumber, isSelected && styles.selectedDay]}>
                        <Text style={[styles.dayText, isSelected && styles.selectedDayText]}>
                            {day}
                        </Text>
                        {isSelected && <View style={styles.blueDot} />}
                    </View>
                </TouchableOpacity>
            );
        }

        // Add empty cells to complete the grid
        const remainingCells = totalCells - (month.startDay + month.days);
        for (let i = 0; i < remainingCells; i++) {
            days.push(<View key={`empty-end-${i}`} style={styles.dayCell} />);
        }

        return days;
    };

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <View style={styles.modalContent}>
                    <View style={styles.handle} />

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Week Days Header */}
                        <View style={styles.weekDaysContainer}>
                            {weekDays.map((day) => (
                                <View key={day} style={styles.weekDayCell}>
                                    <Text style={styles.weekDayText}>{day}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Calendars */}
                        {months.map((month, index) => (
                            <View key={index} style={styles.monthContainer}>
                                <Text style={styles.monthTitle}>{month.name}</Text>
                                <View style={styles.calendarGrid}>
                                    {renderCalendar(month)}
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingBottom: 20,
        width: '100%',
        maxHeight: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: '#E0E0E0',
        borderRadius: 2,
        alignSelf: 'center',
        marginVertical: 12,
    },
    weekDaysContainer: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    weekDayCell: {
        flex: 1,
        alignItems: 'center',
    },
    weekDayText: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_500Medium',
    },
    monthContainer: {
        marginBottom: 30,
    },
    monthTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: `${100 / 7}%`,
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    dayNumber: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    dayText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    selectedDay: {
        // Selected state styling handled by dot only
    },
    selectedDayText: {
        color: colors.black,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    blueDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#235AFF',
        position: 'absolute',
        top: 2,
        right: -2,
    },
});

export default CalendarView;

