import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import {
    ActivityIndicator,
    Animated,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useBookingDetail } from '../../src/hooks/customer/useBookingDetail';
import { useCustomerBranch } from '../../src/hooks/customer/useCustomerBranch';
import { useBarber } from '../../src/hooks/customer/useBarber';

const BookingDetail = () => {
    const router = useRouter();
    const { bookingId, status, openFeedback } = useLocalSearchParams();
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [showThankYouModal, setShowThankYouModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmConfig, setConfirmConfig] = useState({ title: '', message: '', onConfirm: () => { } });

    const handleConfirmAction = (title, message, onConfirm) => {
        setConfirmConfig({ title, message, onConfirm });
        setShowConfirmModal(true);
    };

    const { data: booking, isLoading: bookingLoading } = useBookingDetail(bookingId);


    // Get branch and barber IDs from booking
    const branchId = booking?.branchId?.id || booking?.branchId;
    const barberId = booking?.barberId?.id || booking?.barberId;

    const { data: branch } = useCustomerBranch(branchId);
    const { data: barber } = useBarber(barberId);

    const ratingLabels = {
        0: '',
        1: 'Terrible',
        2: 'Poor',
        3: 'OK',
        4: 'Good',
        5: 'Excellent'
    };

    // Auto-open feedback modal if openFeedback param is true
    useEffect(() => {
        if (openFeedback === 'true' && status === 'Completed') {
            setShowFeedbackModal(true);
        }
    }, [openFeedback, status]);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(300)).current;

    const openActionDeck = () => {
        setShowFeedbackModal(true);
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const closeActionDeck = (callback) => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 300,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setShowFeedbackModal(false);
            if (callback) callback();
        });
    };

    const handleSubmitFeedback = () => {
        closeActionDeck(() => {
            setIsFeedbackSubmitted(true);
            setShowThankYouModal(true);
        });
    };

    const handleBackToHome = () => {
        setShowThankYouModal(false);
        router.replace('/home');
    };

    // Format booking date
    const formatBookingDate = () => {
        if (!booking?.bookingDate) return 'N/A';
        const date = new Date(booking.bookingDate);
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        return `${date.toLocaleDateString('en-US', options)} at ${booking.startTime || 'N/A'}`;
    };

    // Calculate total price
    const calculateTotal = () => {
        if (!booking?.services?.length) return 0;
        return booking.services.reduce((sum, s) => sum + (s.price || 0), 0);
    };

    // Calculate total duration
    const getTotalDuration = () => {
        if (!booking?.services?.length) return 0;
        return booking.services.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    };

    if (bookingLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#235AFF" />
                    <Text style={styles.loadingText}>Loading booking details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!booking) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color={colors.black} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Bookings Detail</Text>
                </View>
                <View style={styles.loadingContainer}>
                    <Text style={styles.emptyText}>Booking not found</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Bookings Detail</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Salon/Branch Card */}
                <View style={styles.salonCard}>
                    <Image
                        source={{ uri: branch?.gallery?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop' }}
                        style={styles.salonImage}
                    />
                    <View style={styles.salonInfo}>
                        <View style={styles.salonHeaderRow}>
                            <Text style={styles.salonName}>{branch?.name || 'Salon'}</Text>
                        </View>
                        <View style={styles.locationRow}>
                            <Ionicons name="location-outline" size={16} color="#BCBCBC" />
                            <Text style={styles.locationText}>{branch?.address || 'Address not available'}</Text>
                        </View>
                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={16} color="#FFD700" />
                            <Text style={styles.ratingText}>4.7 <Text style={styles.ratingCount}>(312)</Text></Text>
                        </View>
                    </View>
                </View>

                {/* Booking Details */}
                <Text style={styles.sectionTitle}>Booking details</Text>
                <View style={styles.detailsContainer}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Date</Text>
                        <Text style={styles.detailValue}>{formatBookingDate()}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Stylist</Text>
                        <Text style={styles.detailValue}>
                            {barber?.name || 'Any stylist'} - {getTotalDuration()} Mins
                        </Text>
                    </View>
                    {booking.notes && (
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Notes</Text>
                            <Text style={styles.detailValue}>{booking.notes}</Text>
                        </View>
                    )}
                </View>

                {/* Payment */}
                <Text style={styles.sectionTitle}>Payment</Text>
                <View style={styles.paymentInfo}>
                    <Text style={styles.paymentOptionTitle}>Pay Online Now</Text>
                    <Text style={styles.paymentOptionSub}>Secure your booking instantly</Text>
                </View>

                {/* Pricing Details */}
                <Text style={styles.sectionTitle}>Pricing Details</Text>
                <View style={styles.pricingContainer}>
                    {booking.services?.map((service, index) => (
                        <View key={index} style={styles.priceRow}>
                            <Text style={styles.priceLabel}>{service.name}</Text>
                            <Text style={styles.priceValue}>${service.price?.toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${calculateTotal().toFixed(2)}</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <View style={styles.footerButtonRow}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={openActionDeck}
                    >
                        <Text style={styles.actionButtonText}>Take Action</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Action Deck Modal */}
            <Modal
                visible={showFeedbackModal}
                transparent={true}
                animationType="none"
                onRequestClose={() => closeActionDeck()}
            >
                <TouchableWithoutFeedback onPress={() => closeActionDeck()}>
                    <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
                        <TouchableWithoutFeedback>
                            <Animated.View
                                style={[
                                    styles.feedbackModal,
                                    { transform: [{ translateY: slideAnim }] }
                                ]}
                            >
                                <View style={styles.modalHandle} />
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={() => closeActionDeck()}
                                >
                                    <Ionicons name="close" size={24} color="#8F8F8F" />
                                </TouchableOpacity>

                                <Text style={styles.deckTitle}>Booking Action</Text>

                                <View style={styles.starsContainer}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                            <Ionicons
                                                name={star <= rating ? "star" : "star-outline"}
                                                size={40}
                                                color="#FFD700"
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="Tell us about your experience..."
                                    multiline
                                    numberOfLines={4}
                                    value={feedback}
                                    onChangeText={setFeedback}
                                    textAlignVertical="top"
                                />

                                <View style={styles.deckButtonRow}>
                                    <TouchableOpacity
                                        style={[styles.deckButton, styles.cancelButton]}
                                        onPress={() => handleConfirmAction(
                                            'Cancel Booking',
                                            'Are you sure you want to cancel this booking?',
                                            () => closeActionDeck()
                                        )}
                                    >
                                        <Text style={styles.cancelButtonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.deckButton, styles.completeButton]}
                                        onPress={() => handleConfirmAction(
                                            'Complete Booking',
                                            'Are you sure you want to mark this booking as complete?',
                                            () => closeActionDeck(handleSubmitFeedback)
                                        )}
                                    >
                                        <Text style={styles.completeButtonText}>Complete</Text>
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Confirmation Modal */}
            <Modal
                visible={showConfirmModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowConfirmModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowConfirmModal(false)}>
                    <View style={styles.modalOverlayCenter}>
                        <TouchableWithoutFeedback>
                            <View style={styles.confirmModal}>
                                <Text style={styles.confirmTitle}>{confirmConfig.title}</Text>
                                <Text style={styles.confirmMessage}>{confirmConfig.message}</Text>
                                <View style={styles.confirmButtonRow}>
                                    <TouchableOpacity
                                        style={[styles.confirmButton, styles.confirmNoButton]}
                                        onPress={() => setShowConfirmModal(false)}
                                    >
                                        <Text style={styles.confirmNoButtonText}>No</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.confirmButton, styles.confirmYesButton]}
                                        onPress={() => {
                                            setShowConfirmModal(false);
                                            confirmConfig.onConfirm();
                                        }}
                                    >
                                        <Text style={styles.confirmYesButtonText}>Yes, Proceed</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>


            {/* Thank You Modal */}
            <Modal
                visible={showThankYouModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowThankYouModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowThankYouModal(false)}>
                    <View style={styles.modalOverlayCenter}>
                        <TouchableWithoutFeedback>
                            <View style={styles.thankYouModal}>
                                <View style={styles.checkmarkCircle}>
                                    <Ionicons name="checkmark" size={50} color={colors.white} />
                                </View>
                                <Text style={styles.thankYouTitle}>Thank you</Text>
                                <Text style={styles.thankYouText}>Thank you for your valuable feedback</Text>
                                <TouchableOpacity
                                    style={styles.backToHomeButton}
                                    onPress={handleBackToHome}
                                >
                                    <Text style={styles.backToHomeButtonText} numberOfLines={1}>Back to Home</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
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
    emptyText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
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
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    salonCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 12,
        flexDirection: 'row',
        marginTop: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    salonImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    salonInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    salonHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    salonName: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    locationText: {
        fontSize: 14,
        color: '#8F8F8F',
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
        flex: 1,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 5,
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    ratingCount: {
        fontWeight: '400',
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginTop: 25,
        marginBottom: 12,
    },
    detailsContainer: {
        backgroundColor: 'transparent',
    },
    detailItem: {
        marginBottom: 15,
    },
    detailLabel: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 5,
    },
    detailValue: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    paymentInfo: {
        paddingVertical: 5,
    },
    paymentOptionTitle: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    paymentOptionSub: {
        fontSize: 14,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    pricingContainer: {
        marginTop: 5,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    priceLabel: {
        fontSize: 14,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    priceValue: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_600SemiBold',
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: 15,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    totalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    footerButtonRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    actionButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    deckTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 10,
    },
    deckButtonRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    deckButton: {
        flex: 1,
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#FF4141',
    },
    completeButton: {
        backgroundColor: '#235AFF',
    },
    cancelButtonText: {
        color: '#FF4141',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    completeButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    feedbackModal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
    },
    modalOverlayCenter: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalHandle: {
        width: 50,
        height: 5,
        backgroundColor: '#E0E0E0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },
    closeButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        zIndex: 1,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginVertical: 15,
    },
    feedbackInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 15,
        padding: 15,
        fontSize: 14,
        fontFamily: 'Inter_400Regular',
        color: colors.black,
        minHeight: 100,
        marginBottom: 20,
    },
    confirmModal: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 25,
        width: '80%',
        alignItems: 'center',
    },
    confirmTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 10,
    },
    confirmMessage: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
    },
    confirmButtonRow: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    confirmButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    confirmNoButton: {
        backgroundColor: '#F5F5F5',
    },
    confirmYesButton: {
        backgroundColor: '#235AFF',
    },
    confirmNoButtonText: {
        color: colors.black,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    confirmYesButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    thankYouModal: {

        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 30,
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
    thankYouTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 12,
    },
    thankYouText: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 30,
    },
    backToHomeButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backToHomeButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default BookingDetail;
