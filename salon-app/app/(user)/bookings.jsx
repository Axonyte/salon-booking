import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
    Animated,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomTabs from '../../src/components/common/BottomTabs';
import BookingCardWithBranch from '../../src/components/user/BookingCardWithBranch';
import { colors } from '../../src/constants/colors';
import { useCustomerBookings, useUpdateBookingStatus } from '../../src/hooks/customer/useCustomerBookings';

const Bookings = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [showOptionsModal, setShowOptionsModal] = useState(false);
    const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
    const [showCancelSuccessModal, setShowCancelSuccessModal] = useState(false);
    const [bookingIdToCancel, setBookingIdToCancel] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Animation Values
    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const contentTranslateY = useRef(new Animated.Value(600)).current;

    const animateOpen = () => {
        Animated.parallel([
            Animated.timing(backdropOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.spring(contentTranslateY, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true })
        ]).start();
    };

    const animateClose = (callback) => {
        Animated.parallel([
            Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
            Animated.timing(contentTranslateY, { toValue: 600, duration: 250, useNativeDriver: true })
        ]).start(callback);
    };

    const { data: rawBookings, isLoading } = useCustomerBookings({});
    const { mutate: updateStatus, isPending: isUpdating } = useUpdateBookingStatus();

    const bookings = React.useMemo(() => {
        if (!rawBookings) return [];

        return rawBookings.map(b => {
            // Map backend status to frontend tab categories
            let displayStatus = 'Upcoming';
            if (b.status === 'completed' || b.status === 'paid') displayStatus = 'Completed';
            if (b.status === 'cancelled') displayStatus = 'Cancelled';

            // Format date
            const date = new Date(b.bookingDate);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            return {
                id: b.id || b._id,
                date: `${dateStr} - ${b.startTime}`,
                branchId: typeof b.branchId === 'object' ? b.branchId?.id : b.branchId,
                barberId: typeof b.barberId === 'object' ? b.barberId?.id : b.barberId,
                services: (b.services || []).map(s => s.name).join(', '),
                status: displayStatus,
                rawStatus: b.status,
            };
        });
    }, [rawBookings]);

    const handleCancelBooking = (bookingId) => {
        setBookingIdToCancel(bookingId);
        setShowCancelConfirmModal(true);
        animateOpen();
    };

    const confirmCancellation = () => {
        if (!bookingIdToCancel) return;

        updateStatus(
            { id: bookingIdToCancel, status: 'cancelled' },
            {
                onSuccess: () => {
                    animateClose(() => {
                        setShowCancelConfirmModal(false);
                        setTimeout(() => {
                            setShowCancelSuccessModal(true);
                        }, 300);
                    });
                },
                onError: (error) => {
                    console.error('Cancellation failed:', error);
                    // Optionally show an error message to the user
                    animateClose(() => {
                        setShowCancelConfirmModal(false);
                    });
                }
            }
        );
    };

    const handleViewDetails = (item) => {
        setSelectedBooking(item);
        setShowOptionsModal(true);
        animateOpen();
    };

    const closeOptionsModal = () => {
        animateClose(() => setShowOptionsModal(false));
    };

    const closeCancelModal = () => {
        animateClose(() => setShowCancelConfirmModal(false));
    };

    const handleViewReceipt = () => {
        setShowOptionsModal(false);
        router.push('/(user)/payment-receipt');
    };

    const handleViewBookingDetails = () => {
        setShowOptionsModal(false);
        router.push({
            pathname: '/(user)/booking-detail',
            params: {
                bookingId: selectedBooking?.id,
                status: selectedBooking?.status || 'Upcoming'
            }
        });
    };

    const handleBookRepeat = () => {
        setShowOptionsModal(false);
        router.push('/(user)/home');
    };

    const handleLeaveFeedback = () => {
        setShowOptionsModal(false);
        router.push({
            pathname: '/(user)/booking-detail',
            params: {
                bookingId: selectedBooking?.id,
                status: 'Completed',
                openFeedback: 'true'
            }
        });
    };

    const renderBookingCard = ({ item }) => (
        <BookingCardWithBranch
            item={item}
            onCancel={handleCancelBooking}
            onViewDetails={() => handleViewDetails(item)}
        />
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Bookings</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {['Upcoming', 'Completed', 'Cancelled'].map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                            {tab}
                        </Text>
                        {activeTab === tab && <View style={styles.activeIndicator} />}
                    </TouchableOpacity>
                ))}
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2C5FFF" />
                    <Text style={styles.loadingText}>Fetching your bookings...</Text>
                </View>
            ) : (
                <FlatList
                    data={bookings.filter(b => b.status === activeTab)}
                    renderItem={renderBookingCard}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings</Text>
                        </View>
                    }
                />
            )}

            {/* Options Modal */}
            <Modal
                visible={showOptionsModal}
                transparent={true}
                animationType="none"
                onRequestClose={closeOptionsModal}
            >
                <View style={styles.modalOverlay}>
                    <Animated.View
                        style={[styles.modalBlur, { opacity: backdropOpacity }]}
                    >
                        <TouchableWithoutFeedback onPress={closeOptionsModal}>
                            <View style={{ flex: 1 }} />
                        </TouchableWithoutFeedback>
                    </Animated.View>

                    <Animated.View
                        style={[
                            styles.optionsModal,
                            { transform: [{ translateY: contentTranslateY }] }
                        ]}
                    >
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Options</Text>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={handleViewReceipt}
                        >
                            <Text style={styles.optionButtonText}>View Receipt</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={handleViewBookingDetails}
                        >
                            <Text style={styles.optionButtonText}>View Details</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={handleBookRepeat}
                        >
                            <Text style={styles.optionButtonText}>Book a Repeat</Text>
                        </TouchableOpacity>

                        {selectedBooking?.status === 'Completed' && (
                            <TouchableOpacity
                                style={styles.feedbackButton}
                                onPress={handleLeaveFeedback}
                            >
                                <Text style={styles.feedbackButtonText}>Leave your Feedback</Text>
                            </TouchableOpacity>
                        )}
                    </Animated.View>
                </View>
            </Modal>

            {/* Cancel Confirmation Modal */}
            <Modal
                visible={showCancelConfirmModal}
                transparent={true}
                animationType="none"
                onRequestClose={closeCancelModal}
            >
                <View style={styles.modalOverlay}>
                    <Animated.View
                        style={[styles.modalBlur, { opacity: backdropOpacity }]}
                    >
                        <TouchableWithoutFeedback onPress={closeCancelModal}>
                            <View style={{ flex: 1 }} />
                        </TouchableWithoutFeedback>
                    </Animated.View>

                    <Animated.View
                        style={[
                            styles.cancelModal,
                            { transform: [{ translateY: contentTranslateY }] }
                        ]}
                    >
                        <View style={styles.modalHandle} />
                        <Text style={styles.cancelTitle}>Cancel Booking</Text>
                        <Text style={styles.cancelSubTitle}>Are you sure you want to cancel?</Text>
                        <Text style={styles.cancelDescription}>
                            Canceling your appointment will remove it from your upcoming bookings.
                        </Text>

                        <TouchableOpacity
                            style={styles.outlinedCancelButton}
                            onPress={confirmCancellation}
                            disabled={isUpdating}
                        >
                            {isUpdating ? (
                                <ActivityIndicator size="small" color="#235AFF" />
                            ) : (
                                <Text style={styles.outlinedCancelButtonText}>Yes, Cancel Booking</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.solidKeepButton}
                            onPress={closeCancelModal}
                        >
                            <Text style={styles.solidKeepButtonText}>Keep Appointment</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Modal>

            {/* Cancel Success Modal */}
            <Modal
                visible={showCancelSuccessModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowCancelSuccessModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowCancelSuccessModal(false)}>
                    <View style={styles.modalOverlayCenter}>
                        <TouchableWithoutFeedback>
                            <View style={styles.successModal}>
                                <View style={styles.checkmarkCircle}>
                                    <Ionicons name="checkmark" size={50} color={colors.white} />
                                </View>
                                <Text style={styles.successTitle}>Booking Cancelled</Text>
                                <Text style={styles.successText}>Your appointment has been successfully canceled.</Text>
                                <TouchableOpacity
                                    style={styles.backToBookingsButton}
                                    onPress={() => setShowCancelSuccessModal(false)}
                                >
                                    <Text style={styles.backToBookingsButtonText}>Back to Bookings</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <BottomTabs />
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
        gap: 15,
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
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        marginBottom: 20,
    },
    tab: {
        paddingVertical: 15,
        marginRight: 25,
        alignItems: 'center',
    },
    activeTab: {
        // borderBottomWidth: 2,
        // borderBottomColor: '#2C5FFF',
    },
    tabText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_500Medium',
    },
    activeTabText: {
        color: '#2C5FFF',
        fontFamily: 'Inter_600SemiBold',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        height: 2,
        width: '100%',
        backgroundColor: '#2C5FFF',
        borderRadius: 1,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    card: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 15,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardDate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    cancelledLabel: {
        fontSize: 12,
        color: '#FF6347',
        fontFamily: 'Inter_500Medium',
    },
    cardContent: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    salonImage: {
        width: 80,
        height: 80,
        borderRadius: 15,
    },
    salonInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    salonName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 4,
    },
    salonLocation: {
        fontSize: 12,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        marginBottom: 4,
    },
    servicesText: {
        fontSize: 12,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#2C5FFF',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    viewReceiptButton: {
        flex: 1,
        backgroundColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    viewReceiptButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalBlur: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    optionsModal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 20,
    },
    optionButton: {
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: colors.white,
    },
    optionButtonText: {
        color: '#235AFF',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    feedbackButton: {
        backgroundColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 4,
    },
    feedbackButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    cancelModal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
    },
    modalHandle: {
        width: 50,
        height: 5,
        backgroundColor: '#E0E0E0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },
    cancelTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 20,
    },
    cancelSubTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 10,
    },
    cancelDescription: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        lineHeight: 20,
        marginBottom: 30,
    },
    outlinedCancelButton: {
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 18,
        alignItems: 'center',
        marginBottom: 12,
    },
    outlinedCancelButtonText: {
        color: '#235AFF',
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    solidKeepButton: {
        backgroundColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 18,
        alignItems: 'center',
    },
    solidKeepButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlayCenter: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        width: '85%',
        alignItems: 'center',
    },
    checkmarkCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 12,
        textAlign: 'center',
    },
    successText: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 30,
    },
    backToBookingsButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
    },
    backToBookingsButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default Bookings;


