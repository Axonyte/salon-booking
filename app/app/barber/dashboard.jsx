import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import CalendarView from './components/CalendarView';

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

    const StatCard = ({ title, value, showButton = false }) => (
        <View style={styles.statCard}>
            <Text style={styles.statTitle}>{title}</Text>
            <Text style={styles.statValue}>{value}</Text>
            {showButton && (
                <TouchableOpacity
                    style={styles.viewCalendarButton}
                    onPress={() => setShowCalendar(true)}
                >
                    <Text style={styles.viewCalendarText}>View Calendar</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.white} />
                </TouchableOpacity>
            )}
        </View>
    );

    const BookingCard = ({ booking }) => (
        <View style={styles.bookingCard}>
            <View style={styles.bookingHeader}>
                <View style={styles.customerInfo}>
                    <Image
                        source={{ uri: booking.customerImage }}
                        style={styles.customerImage}
                    />
                    <Text style={styles.customerName}>{booking.customerName}</Text>
                </View>
                <View style={styles.bookingDetails}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>{booking.date}</Text>
                    <Text style={styles.detailLabel}>Time</Text>
                    <Text style={styles.detailValue}>{booking.time}</Text>
                </View>
            </View>

            <View style={styles.servicesContainer}>
                {booking.services.map((service, index) => (
                    <View key={index} style={styles.serviceTag}>
                        <Text style={styles.serviceText}>{service}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.dottedSeparator} />

            <TouchableOpacity style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </TouchableOpacity>
        </View>
    );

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
                    <StatCard title="My Calendar" value="" showButton={true} />
                </View>

                {/* Today Booking Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today Booking</Text>
                    {todayBookings.map((booking) => (
                        <BookingCard key={booking.id} booking={booking} />
                    ))}
                </View>
            </ScrollView>

            {/* Calendar Modal */}
            <CalendarView
                visible={showCalendar}
                onClose={() => setShowCalendar(false)}
            />

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="home" size={24} color="#235AFF" />
                    <Text style={[styles.navText, styles.navTextActive]}>Home</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/bookings')}
                >
                    <Ionicons name="calendar-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Bookings</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/services')}
                >
                    <Ionicons name="heart-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Services</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/profile')}
                >
                    <Ionicons name="person-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Profile</Text>
                </TouchableOpacity>
            </View>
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
    statCard: {
        width: '48%',
        backgroundColor: colors.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#235AFF',
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    statTitle: {
        fontSize: 14,
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_400Regular',
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Inter_700Bold',
    },
    viewCalendarButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#235AFF',
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 10,
        alignSelf: 'flex-end',
        gap: 5,
    },
    viewCalendarText: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
        whiteSpace: 'nowrap',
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
    bookingCard: {
        backgroundColor: colors.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        padding: 15,
        marginBottom: 15,
    },
    bookingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    customerImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    customerName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    bookingDetails: {
        alignItems: 'flex-end',
    },
    detailLabel: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    detailValue: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    servicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    serviceTag: {
        backgroundColor: '#F0F4FF',
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    serviceText: {
        fontSize: 12,
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    dottedSeparator: {
        borderTopWidth: 1,
        borderTopColor: '#235AFF',
        borderStyle: 'dashed',
        marginVertical: 15,
        marginHorizontal: -15, // Extend to card edges
    },
    cancelButton: {
        backgroundColor: '#235AFF',
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingBottom: 20,
        paddingTop: 10,
        paddingHorizontal: 20,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    navText: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    navTextActive: {
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default BarberDashboard;
