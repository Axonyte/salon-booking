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
import CancelModal from '../../src/components/barber/CancelModal';
import SuccessModal from '../../src/components/barber/SuccessModal';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { useBarberBookings } from '../../src/hooks/barber/useBarberBookings';

const BarberBookings = () => {
    const router = useRouter();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Map tab names to backend statuses
    const statusMap = {
        'Upcoming': 'confirmed',
        'Completed': 'completed',
        'Cancelled': 'cancelled'
    };

    const {
        data: bookings = [],
        isLoading,
        refetch,
        isRefetching
    } = useBarberBookings(user?.id, statusMap[activeTab]);

    const confirmCancelBooking = () => {
        if (!selectedBooking) return;
        // In real app, send cancellation to backend
        console.log('Cancelling booking:', selectedBooking.id);
        setShowCancelModal(false);
        setCancelReason('');
        setShowSuccessModal(true);
    };

    const keepAppointment = () => {
        setShowCancelModal(false);
        setCancelReason('');
        setSelectedBooking(null);
    };

    const handleBackToHome = () => {
        setShowSuccessModal(false);
        setSelectedBooking(null);
        router.push('/barber/dashboard');
    };

    const tabs = ['Upcoming', 'Completed', 'Cancelled'];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Booking</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={styles.tab}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[
                            styles.tabText,
                            activeTab === tab && styles.tabTextActive
                        ]}>
                            {tab}
                        </Text>
                        {activeTab === tab && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                ))}
            </View>

            {/* Bookings List */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#235AFF" />
                }
            >
                {isLoading && !isRefetching ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator size="large" color="#235AFF" />
                    </View>
                ) : bookings.length > 0 ? (
                    bookings.map((booking) => (
                        <BookingCard
                            key={booking.id}
                            booking={{
                                ...booking,
                                customerName: booking.customerId?.name || booking.customerId?.full_name || 'Customer',
                                customerImage: booking.customerId?.avatar || 'https://randomuser.me/api/portraits/men/1.jpg',
                                services: booking.services?.map(s => s.name) || [],
                                date: new Date(booking.bookingDate).toLocaleDateString(),
                                time: booking.startTime
                            }}
                            onPress={() => router.push({
                                pathname: '/barber/booking-detail',
                                params: {
                                    id: booking.id,
                                    customerName: booking.customerId?.name,
                                    customerImage: booking.customerId?.avatar,
                                    status: activeTab
                                }
                            })}
                            showButton={activeTab === 'Upcoming'}
                        />
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings found</Text>
                    </View>
                )}
            </ScrollView>

            {/* Cancel Booking Modal */}
            <CancelModal
                visible={showCancelModal}
                onCancel={confirmCancelBooking}
                onKeep={keepAppointment}
                reason={cancelReason}
                setReason={setCancelReason}
            />

            {/* Success Modal */}
            <SuccessModal
                visible={showSuccessModal}
                title="Booking Canceled"
                message="Your appointment has been successfully canceled."
                onBack={handleBackToHome}
            />

            {/* Bottom Navigation */}
            <BarberBottomNav activeRoute="/barber/bookings" />
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        marginBottom: 20,
    },
    tab: {
        marginRight: 30,
        paddingBottom: 12,
        position: 'relative',
    },
    tabText: {
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    tabTextActive: {
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: '#235AFF',
    },
    loaderContainer: {
        paddingVertical: 50,
        alignItems: 'center',
    },
    emptyContainer: {
        paddingVertical: 100,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
});

export default BarberBookings;




