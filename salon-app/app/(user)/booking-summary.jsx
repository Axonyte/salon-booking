import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import useBookingStore from '../../src/store/useBookingStore';

import { useAuthContext } from '../../src/context/AuthContext';
import useCreateBooking from '../../src/hooks/customer/useCreateBooking';

const BookingSummary = () => {
    const router = useRouter();
    const { salon, barber, selectedServices, selectedDate, selectedTime, resetBooking } = useBookingStore();
    const { user } = useAuthContext();
    const { mutate: createBooking, isPending } = useCreateBooking();
    const [paymentMethod, setPaymentMethod] = useState('online');
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const subtotal = (selectedServices || []).reduce((acc, s) => acc + (s.price || 0), 0);
    const discount = 3.00;
    const total = Math.max(0, subtotal - discount);

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return 'Select Date';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch (e) {
            return dateStr;
        }
    };

    const handleProceed = () => {
        const customerId = user?.id;

        const branchId = salon?.id || salon?.branchId;
        const barberId = barber?.id;

        if (!customerId || !branchId || !barberId) {
            console.error('Missing required booking data:', {
                customerId: customerId,
                branchId: branchId,
                barberId: barberId
            });
            alert('Selection incomplete. Please ensure salon, barber, and services are selected.');
            return;
        }

        const bookingPayload = {
            customerId: user.id,
            branchId: salon.id,
            barberId: barber.id,
            services: (selectedServices || []).map(s => ({
                serviceId: s.id,
                name: s.name,
                price: s.price,
                durationMinutes: s.duration
            })),
            bookingDate: new Date(selectedDate).toISOString(),
            startTime: selectedTime?.start,
            endTime: selectedTime?.end,
            totalDuration: selectedTime?.totalDuration,
            status: 'confirmed'
        };

        console.log('[DEBUG] Sending booking payload:', JSON.stringify(bookingPayload, null, 2));

        if (paymentMethod === 'online') {
            // For online, we might want to pass the data to the next screen
            // or create a 'pending' booking first. 
            // For now, let's just proceed to payment method screen.
            router.push('/(user)/payment-method');
        } else {
            // Pay at salon - direct DB storage
            createBooking(bookingPayload, {
                onSuccess: (data) => {
                    setShowSuccessModal(true);
                },
                onError: (error) => {
                    console.error('Booking failed:', error);
                    alert('Failed to create booking. Please try again.');
                }
            });
        }
    };

    const handleBackToHome = () => {
        setShowSuccessModal(false);
        resetBooking();
        router.replace('/(user)/home');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking summary</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Salon Card */}
                <View style={styles.salonCard}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop' }}
                        style={styles.salonImage}
                    />
                    <View style={styles.salonInfo}>
                        <View style={styles.salonHeaderRow}>
                            <Text style={styles.salonName}>{salon?.name || 'Salon Name'}</Text>
                        </View>
                        <View style={styles.locationRow}>
                            <Ionicons name="location-outline" size={16} color="#BCBCBC" />
                            <Text style={styles.locationText}>Moratuwa, Colombo</Text>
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
                        <Text style={styles.detailValue}>
                            {formatDateDisplay(selectedDate)} at {selectedTime?.start || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Stylist</Text>
                        <Text style={styles.detailValue}>
                            {barber?.name || 'Any stylist'} - {selectedTime?.totalDuration || 0} Mins
                        </Text>
                    </View>
                </View>

                {/* Payment */}
                <Text style={styles.sectionTitle}>Payment</Text>
                <TouchableOpacity
                    style={styles.paymentOption}
                    onPress={() => setPaymentMethod('online')}
                >
                    <View style={styles.paymentTextCol}>
                        <Text style={styles.paymentOptionTitle}>Pay Online Now</Text>
                        <Text style={styles.paymentOptionSub}>Secure your booking instantly</Text>
                    </View>
                    <View style={[styles.radioButton, paymentMethod === 'online' && styles.radioButtonActive]}>
                        {paymentMethod === 'online' && <View style={styles.radioButtonInner} />}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.paymentOption}
                    onPress={() => setPaymentMethod('at_salon')}
                >
                    <View style={styles.paymentTextCol}>
                        <Text style={styles.paymentOptionTitle}>Pay at Salon</Text>
                        <Text style={styles.paymentOptionSub}>Settle payment after your appointment</Text>
                    </View>
                    <View style={[styles.radioButton, paymentMethod === 'at_salon' && styles.radioButtonActive]}>
                        {paymentMethod === 'at_salon' && <View style={styles.radioButtonInner} />}
                    </View>
                </TouchableOpacity>

                {/* Pricing Details */}
                <Text style={styles.sectionTitle}>Pricing Details</Text>
                <View style={styles.pricingContainer}>
                    {(selectedServices || []).map((service, index) => (
                        <View key={index} style={styles.priceRow}>
                            <Text style={styles.priceLabel}>{service.name}</Text>
                            <Text style={styles.priceValue}>${(service.price || 0).toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Discount</Text>
                        <Text style={[styles.priceValue, { color: '#00BFA5' }]}>${discount.toFixed(2)}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.proceedButton,
                        isPending && { opacity: 0.7 }
                    ]}
                    onPress={handleProceed}
                    disabled={isPending}
                >
                    {isPending ? (
                        <ActivityIndicator color={colors.white} />
                    ) : (
                        <Text style={styles.proceedButtonText}>
                            {paymentMethod === 'online' ? 'Proceed to Payment' : 'Confirm Booking'}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Success Modal */}
            <Modal
                visible={showSuccessModal}
                transparent={true}
                animationType="fade"
                onRequestClose={handleBackToHome}
            >
                <TouchableWithoutFeedback onPress={handleBackToHome}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.thankYouModal}>
                                <View style={styles.checkmarkCircle}>
                                    <Ionicons name="checkmark" size={50} color={colors.white} />
                                </View>
                                <Text style={styles.thankYouTitle}>Thank you</Text>
                                <Text style={styles.thankYouText}>Your appointment has been successfully booked!</Text>
                                <TouchableOpacity
                                    style={styles.backToHomeButton}
                                    onPress={handleBackToHome}
                                >
                                    <Text style={styles.backToHomeButtonText}>Back to Home</Text>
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
        width: 100,
        height: 100,
        borderRadius: 15,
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
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    distanceText: {
        fontSize: 12,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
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
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginTop: 30,
        marginBottom: 15,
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
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    paymentTextCol: {
        flex: 1,
    },
    paymentOptionTitle: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    paymentOptionSub: {
        fontSize: 12,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    radioButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioButtonActive: {
        borderColor: '#235AFF',
    },
    radioButtonInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#235AFF',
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
    proceedButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: "#235AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    proceedButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    thankYouModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        marginHorizontal: 30,
        alignItems: 'center',
        alignSelf: 'center',
        width: '85%',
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
        paddingHorizontal: 50,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
    },
    backToHomeButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default BookingSummary;


