import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookingCard from '../../src/components/barber/BookingCard';
import BarberBottomNav from '../../src/components/barber/BottomNav';
import CalendarView from '../../src/components/barber/CalendarView';
import StatCard from '../../src/components/barber/StatCard';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { useBarberDashboard } from '../../src/hooks/barber/useBarberDashboard';

const BarberDashboard = () => {
    const router = useRouter();
    const { user } = useAuth();
    const [showCalendar, setShowCalendar] = useState(false);

    const {
        data: dashboardData,
        isLoading,
        isError,
        refetch,
        isRefetching
    } = useBarberDashboard(user?.id);

    const barberName = user?.name || "Barber";

    const stats = {
        todayBooking: dashboardData?.stats?.todayBookings || 0,
        allBooking: dashboardData?.stats?.totalLifetimeBookings || 0,
        upcomingBooking: dashboardData?.upcoming?.length || 0,
    };

    const todayBookings = dashboardData?.todaySchedule || [];

    if (isLoading && !isRefetching) {
        return (
            <SafeAreaView style={[styles.container, styles.centerContent]}>
                <ActivityIndicator size="large" color="#235AFF" />
                <Text style={styles.loadingText}>Loading Dashboard...</Text>
            </SafeAreaView>
        );
    }

    if (isError) {
        return (
            <SafeAreaView style={[styles.container, styles.centerContent]}>
                <Ionicons name="cloud-offline-outline" size={64} color="#999" />
                <Text style={styles.errorText}>Failed to load dashboard data.</Text>
                <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
                    <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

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

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#235AFF" />
                }
            >
                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <StatCard title="Today Booking" value={String(stats.todayBooking).padStart(2, '0')} />
                    <StatCard title="All Booking" value={String(stats.allBooking).padStart(2, '0')} />
                    <StatCard title="Upcoming Booking" value={String(stats.upcomingBooking).padStart(2, '0')} />
                    <StatCard title="My Calendar" value="" showButton={true} onPressButton={() => setShowCalendar(true)} />
                </View>

                {/* Today Booking Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Today Booking</Text>
                        <Text style={styles.bookingCount}>{todayBookings.length} bookings</Text>
                    </View>

                    {todayBookings.length > 0 ? (
                        todayBookings.map((booking) => (
                            <BookingCard
                                key={booking.id}
                                booking={{
                                    ...booking,
                                    customerName: booking.customer,
                                    customerImage: booking.customerImage,
                                    services: booking.services || [],
                                }}
                                onPress={() => router.push({
                                    pathname: '/barber/booking-detail',
                                    params: {
                                        id: booking.id,
                                        customerName: booking.customer,
                                        customerImage: booking.customerImage,
                                        status: booking.status
                                    }
                                })}
                            />
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Ionicons name="calendar-outline" size={48} color="#CCC" />
                            <Text style={styles.emptyText}>No bookings for today</Text>
                        </View>
                    )}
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
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    bookingCount: {
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
        fontFamily: 'Inter_400Regular',
    },
    errorText: {
        marginTop: 20,
        fontSize: 16,
        color: '#FF4444',
        textAlign: 'center',
        fontFamily: 'Inter_400Regular',
    },
    retryButton: {
        marginTop: 20,
        backgroundColor: '#235AFF',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 25,
    },
    retryText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        backgroundColor: '#FAFAFA',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#EEE',
        borderStyle: 'dashed',
    },
    emptyText: {
        marginTop: 10,
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
});

export default BarberDashboard;


