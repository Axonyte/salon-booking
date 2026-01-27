import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookingCard from '../../src/components/barber/BookingCard';
import BarberBottomNav from '../../src/components/barber/BottomNav';
import CalendarView from '../../src/components/barber/CalendarView';
import StatCard from '../../src/components/barber/StatCard';
import { colors } from '../../src/constants/colors';

const BarberDashboard = () => {
    const router = useRouter();
    const [showCalendar, setShowCalendar] = useState(false);

    // Mock data - in real app, this would come from backend
    const barberName = "John Smith";

    const stats = {
        todayBooking: 5,
        allBooking: 50,
        upcomingBooking: 8,
    };

    const todayBookings = [
        {
            id: 1,
            customerName: 'John Smith',
            customerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
            services: ['Hair Styling', 'Hair Wash', 'Hair Wash'],
            date: '6-21-2025',
            time: '10:00 AM',
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Dashboard</Text>
                    <Text style={styles.headerSubtitle}>Hello {barberName}</Text>
                </View>
                <TouchableOpacity style={styles.notificationButton}>
                    <Ionicons name="notifications-outline" size={24} color={colors.black} />
                    <View style={styles.notificationDot} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <StatCard title="Today Booking" value={String(stats.todayBooking).padStart(2, '0')} />
                    <StatCard title="All Booking" value={String(stats.allBooking).padStart(2, '0')} />
                    <StatCard title="Upcoming Booking" value={String(stats.upcomingBooking).padStart(2, '0')} />
                    <StatCard title="My Calendar" value="" showButton={true} onPressButton={() => setShowCalendar(true)} />
                </View>

                {/* Today Booking Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today Booking</Text>
                    {todayBookings.map((booking) => (
                        <BookingCard
                            key={booking.id}
                            booking={booking}
                            onPress={() => router.push({
                                pathname: '/barber/booking-detail',
                                params: {
                                    id: booking.id,
                                    customerName: booking.customerName,
                                    customerImage: booking.customerImage,
                                    status: 'Upcoming'
                                }
                            })}
                        />
                    ))}
                </View>
            </ScrollView>

            {/* Calendar Modal */}
            <CalendarView
                visible={showCalendar}
                onClose={() => setShowCalendar(false)}
            />

            {/* Bottom Navigation */}
            <BarberBottomNav activeRoute="/barber/dashboard" />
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#999',
        marginTop: 2,
        fontFamily: 'Inter_400Regular',
    },
    notificationButton: {
        position: 'relative',
        padding: 8,
    },
    notificationDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF4444',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 10,
        marginBottom: 30,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberDashboard;


