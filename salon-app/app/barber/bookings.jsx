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
import CancelModal from '../../src/components/barber/CancelModal';
import SuccessModal from '../../src/components/barber/SuccessModal';
import { colors } from '../../src/constants/colors';

const BarberBookings = () => {
    // ... existing state ...
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Mock data - in real app, this would come from backend
    const [bookingsData, setBookingsData] = useState({
        Upcoming: [
            {
                id: 1,
                customerName: 'John Smith',
                customerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
                services: ['Hair Styling', 'Hair Wash', 'Hair Wash'],
                date: '12-21-2025',
                time: '09:00 AM',
            },
            {
                id: 2,
                customerName: 'John Smith',
                customerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
                services: ['Hair Styling', 'Hair Wash', 'Hair Wash'],
                date: '12-21-2025',
                time: '09:00 AM',
            },
            {
                id: 3,
                customerName: 'John Smith',
                customerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
                services: ['Hair Styling', 'Hair Wash', 'Hair Wash'],
                date: '12-21-2025',
                time: '09:00 AM',
            },
        ],
        Completed: [
            {
                id: 4,
                customerName: 'Jane Doe',
                customerImage: 'https://randomuser.me/api/portraits/women/2.jpg',
                services: ['Hair Color', 'Hair Wash'],
                date: '12-15-2025',
                time: '02:00 PM',
            },
        ],
        Cancelled: [
            {
                id: 5,
                customerName: 'Mike Johnson',
                customerImage: 'https://randomuser.me/api/portraits/men/3.jpg',
                services: ['Beard Trim'],
                date: '12-10-2025',
                time: '11:00 AM',
            },
        ],
    });

    const handleCancelBooking = (booking) => {
        setSelectedBooking(booking);
        setShowCancelModal(true);
    };

    const confirmCancelBooking = () => {
        if (!selectedBooking) return;

        // In real app, send cancellation to backend
        console.log('Cancelling booking:', selectedBooking.id);
        console.log('Reason:', cancelReason);

        // Remove the booking from the upcoming list
        setBookingsData(prevData => ({
            ...prevData,
            Upcoming: prevData.Upcoming.filter(booking => booking.id !== selectedBooking.id),
            // Optionally, add to Cancelled list
            Cancelled: [...prevData.Cancelled, { ...selectedBooking, cancelReason }]
        }));

        setShowCancelModal(false);
        setCancelReason('');

        // Show success modal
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
            >
                {bookingsData[activeTab].map((booking) => (
                    <BookingCard
                        key={booking.id}
                        booking={booking}
                        onPress={() => router.push({
                            pathname: '/barber/booking-detail',
                            params: {
                                id: booking.id,
                                customerName: booking.customerName,
                                customerImage: booking.customerImage,
                                status: activeTab
                            }
                        })}
                        showButton={activeTab === 'Upcoming'}
                    />
                ))}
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
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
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

export default BarberBookings;




