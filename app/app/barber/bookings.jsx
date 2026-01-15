import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const BarberBookings = () => {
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

    const BookingCard = ({ booking, showCancelButton }) => (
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

            {showCancelButton && (
                <>
                    <View style={styles.dottedSeparator} />
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => handleCancelBooking(booking)}
                    >
                        <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
    );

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
                        showCancelButton={activeTab === 'Upcoming'}
                    />
                ))}
            </ScrollView>

            {/* Cancel Booking Modal */}
            {showCancelModal && (
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalBackground}
                        activeOpacity={1}
                        onPress={keepAppointment}
                    />
                    <View style={styles.modalContent}>
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Cancel Booking</Text>

                        <Text style={styles.inputLabel}>Type Your Reason</Text>
                        <View style={styles.textAreaContainer}>
                            <TextInput
                                style={styles.textArea}
                                multiline
                                numberOfLines={4}
                                placeholder=""
                                value={cancelReason}
                                onChangeText={setCancelReason}
                                textAlignVertical="top"
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={confirmCancelBooking}
                        >
                            <Text style={styles.modalCancelButtonText}>Yes, Cancel Booking</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.modalKeepButton}
                            onPress={keepAppointment}
                        >
                            <Text style={styles.modalKeepButtonText}>Keep Appointment</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <View style={styles.successModalOverlay}>
                    <BlurView intensity={50} style={styles.blurBackground}>
                        <View style={styles.blurTouchable} />
                    </BlurView>
                    <View style={styles.successModalContent}>
                        <View style={styles.checkmarkCircle}>
                            <Ionicons name="checkmark" size={40} color={colors.white} />
                        </View>
                        <Text style={styles.successTitle}>Booking Canceled</Text>
                        <Text style={styles.successMessage}>
                            Your appointment has been successfully canceled.
                        </Text>
                        <TouchableOpacity
                            style={styles.backToHomeButton}
                            onPress={handleBackToHome}
                        >
                            <Text style={styles.backToHomeButtonText}>Back to Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}


            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/dashboard')}
                >
                    <Ionicons name="home-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Home</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="calendar" size={24} color="#235AFF" />
                    <Text style={[styles.navText, styles.navTextActive]}>Bookings</Text>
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
    },
    serviceTag: {
        backgroundColor: colors.white,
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
        marginHorizontal: -15,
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
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'flex-end',
        zIndex: 1000,
    },
    modalBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: 40,
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#E0E0E0',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'Inter_700Bold',
    },
    inputLabel: {
        fontSize: 14,
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_600SemiBold',
    },
    textAreaContainer: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        marginBottom: 20,
        backgroundColor: colors.white,
    },
    textArea: {
        padding: 15,
        fontSize: 14,
        color: colors.black,
        minHeight: 120,
        fontFamily: 'Inter_400Regular',
    },
    modalCancelButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 12,
    },
    modalCancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    modalKeepButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    modalKeepButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
    successModalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    blurBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    blurTouchable: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    successModalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 30,
        marginHorizontal: 40,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    checkmarkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_700Bold',
    },
    successMessage: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginBottom: 25,
        fontFamily: 'Inter_400Regular',
        lineHeight: 20,
    },
    backToHomeButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 40,
        width: '100%',
        alignItems: 'center',
    },
    backToHomeButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberBookings;
