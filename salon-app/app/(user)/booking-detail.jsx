import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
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

const BookingDetail = () => {
    const router = useRouter();
    const { status, openFeedback } = useLocalSearchParams();
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [showThankYouModal, setShowThankYouModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);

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

    const handleSubmitFeedback = () => {
        setIsFeedbackSubmitted(true);
        setShowFeedbackModal(false);
        setShowThankYouModal(true);
    };

    const handleBackToHome = () => {
        setShowThankYouModal(false);
        router.replace('/home');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Bookings Detail</Text>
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
                            <Text style={styles.salonName}>Hair Avenue</Text>
                            <Text style={styles.distanceText}>2 km</Text>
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
                        <Text style={styles.detailValue}>Wed, Sep 10 at 9:30 AM</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Stylist</Text>
                        <Text style={styles.detailValue}>John Smith - Any stylist - 40 Mins</Text>
                    </View>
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
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Hair Cut</Text>
                        <Text style={styles.priceValue}>$10.00</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Hair Wash</Text>
                        <Text style={styles.priceValue}>$5.00</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Discount</Text>
                        <Text style={styles.priceValue}>$3.00</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>$12.00</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <View style={styles.footerButtonRow}>
                    {status === 'Completed' ? (
                        !isFeedbackSubmitted && (
                            <TouchableOpacity
                                style={styles.feedbackButton}
                                onPress={() => setShowFeedbackModal(true)}
                            >
                                <Text style={styles.feedbackButtonText}>Leave Feedback</Text>
                            </TouchableOpacity>
                        )
                    ) : status !== 'Cancelled' ? (
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={() => {
                                // In a real app, we'd pre-fill context here
                                router.push('/(user)/salon-details');
                            }}
                        >
                            <Text style={styles.editButtonText}>Add more services</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            </View>

            {/* Feedback Modal */}
            <Modal
                visible={showFeedbackModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowFeedbackModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowFeedbackModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.feedbackModal}>
                                <View style={styles.modalHandle} />
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={() => setShowFeedbackModal(false)}
                                >
                                    <Ionicons name="close" size={24} color="#8F8F8F" />
                                </TouchableOpacity>

                                <View style={styles.starsContainer}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                            <Ionicons
                                                name={star <= rating ? "star" : "star-outline"}
                                                size={50}
                                                color="#FFD700"
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <Text style={styles.ratingLabel}>{ratingLabels[rating] || 'Rate Us'}</Text>
                                <Text style={styles.ratingSubtext}>
                                    {rating > 0 ? `You rated John Smith ${rating} stars` : 'Select stars to rate'}
                                </Text>

                                <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="Tell us what you loved or what we can improve..."
                                    multiline
                                    numberOfLines={6}
                                    value={feedback}
                                    onChangeText={setFeedback}
                                    textAlignVertical="top"
                                />

                                <TouchableOpacity
                                    style={styles.updateButton}
                                    onPress={handleSubmitFeedback}
                                >
                                    <Text style={styles.updateButtonText}>Update</Text>
                                </TouchableOpacity>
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
    editButton: {
        flex: 1,
        backgroundColor: colors.white,
        paddingVertical: 18,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        alignItems: 'center',
    },
    editButtonText: {
        color: '#235AFF',
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    feedbackButton: {
        flex: 1,
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    feedbackButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    outlinedButton: {
        backgroundColor: colors.white,
        paddingVertical: 18,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        alignItems: 'center',
    },
    outlinedButtonText: {
        color: '#235AFF',
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    solidButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    solidButtonText: {
        color: colors.white,
        fontSize: 18,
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
        marginVertical: 25,
    },
    ratingLabel: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 8,
    },
    ratingSubtext: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 20,
    },
    feedbackInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 15,
        padding: 15,
        fontSize: 14,
        fontFamily: 'Inter_400Regular',
        color: '#8F8F8F',
        minHeight: 120,
        marginBottom: 20,
    },
    updateButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    updateButtonText: {
        color: colors.white,
        fontSize: 18,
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


