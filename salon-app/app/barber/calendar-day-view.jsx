import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const CalendarDayView = () => {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Get date from params or use default
    const day = params.day || '9';
    const monthName = params.month || 'September 2024';

    // Extract month and year
    const [month, year] = monthName.split(' ');

    // Get day of week - calculate from actual date
    const getDayOfWeek = (dayNum, monthStr, yearStr) => {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = {
            'January': 0, 'February': 1, 'March': 2, 'April': 3,
            'May': 4, 'June': 5, 'July': 6, 'August': 7,
            'September': 8, 'October': 9, 'November': 10, 'December': 11
        };

        const date = new Date(parseInt(yearStr), months[monthStr], parseInt(dayNum));
        return days[date.getDay()];
    };

    const selectedDate = {
        day: getDayOfWeek(day, month, year),
        date: `${month} ${day}`,
    };

    const timeSlots = [
        { id: 1, time: '9:00 AM', status: 'booked' },
        { id: 2, time: '9:30 AM', status: 'free' },
        { id: 3, time: '10:00 AM', status: 'blocked' },
        { id: 4, time: '10:30 AM', status: 'blocked' },
        { id: 5, time: '11:00 AM', status: 'blocked' },
        { id: 6, time: '11:30 AM', status: 'free' },
        { id: 7, time: '12:00PM', status: 'free' },
        { id: 8, time: '12:30PM', status: 'free' },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'booked':
                return '#235AFF';
            case 'free':
                return '#00C853';
            case 'blocked':
                return '#FF3B30';
            default:
                return '#999';
        }
    };

    const getStatusBorderColor = (status) => {
        switch (status) {
            case 'booked':
                return '#235AFF';
            case 'free':
                return '#00C853';
            case 'blocked':
                return '#FF3B30';
            default:
                return '#E0E0E0';
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.canGoBack() && router.back()}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.dayText}>{selectedDate.day}</Text>
                    <Text style={styles.headerTitle}>{selectedDate.date}</Text>
                </View>
            </View>

            {/* Legend */}
            <View style={styles.legendContainer}>
                <Text style={styles.legendTitle}>Time</Text>
                <View style={styles.legendItems}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#235AFF' }]} />
                        <Text style={styles.legendText}>Booked</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#00C853' }]} />
                        <Text style={styles.legendText}>Free</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#FF3B30' }]} />
                        <Text style={styles.legendText}>Blocked</Text>
                    </View>
                </View>
            </View>

            {/* Time Slots */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {timeSlots.map((slot) => (
                    <TouchableOpacity
                        key={slot.id}
                        style={[
                            styles.timeSlot,
                            { borderColor: getStatusBorderColor(slot.status) }
                        ]}
                        onPress={() => {
                            if (slot.status === 'booked') {
                                router.push('/barber/booking-summary');
                            }
                        }}
                    >
                        <Text style={styles.timeText}>{slot.time}</Text>
                        <Ionicons name="chevron-forward" size={20} color="#999" />
                    </TouchableOpacity>
                ))}
            </ScrollView>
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
        paddingHorizontal: 20,
        paddingVertical: 15,
        gap: 12,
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
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    dayText: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
        marginBottom: 2,
    },
    legendContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    legendTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 12,
        fontFamily: 'Inter_700Bold',
    },
    legendItems: {
        flexDirection: 'row',
        gap: 20,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    legendText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    timeSlot: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    timeText: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
});

export default CalendarDayView;


