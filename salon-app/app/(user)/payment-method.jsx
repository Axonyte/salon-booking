import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

import { useAppBooking } from '../../src/context/BookingContext';
import { useAuthContext } from '../../src/context/AuthContext';
import useCreateBooking from '../../src/hooks/customer/useCreateBooking';

const PaymentMethod = () => {
    const router = useRouter();
    const { bookingData, resetBooking } = useAppBooking();
    const { user } = useAuthContext();
    const { mutate: createBooking, isPending } = useCreateBooking();
    const [selectedCard, setSelectedCard] = useState('card1');
    const [showAddCardModal, setShowAddCardModal] = useState(false);
    const [showProcessingModal, setShowProcessingModal] = useState(false);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);

    // Add card form state
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCVC, setCardCVC] = useState('');
    const [cardHolderName, setCardHolderName] = useState('');

    // Mock saved cards
    const savedCards = [
        { id: 'card1', type: 'mastercard', last4: '2345', brand: 'Mastercard' },
        { id: 'card2', type: 'visa', last4: '3456', brand: 'Visa' },
    ];

    const handlePayNow = () => {
        const bookingPayload = {
            customerId: user?.id,
            branchId: bookingData.branchId,
            barberId: bookingData.barberId,
            services: bookingData.selectedServices.map(s => ({
                serviceId: s.id || s._id,
                name: s.name,
                price: s.price,
                durationMinutes: s.duration || s.durationMinutes
            })),
            bookingDate: bookingData.selectedDate,
            startTime: bookingData.selectedTime?.start,
            endTime: bookingData.selectedTime?.end,
            totalDuration: bookingData.selectedTime?.totalDuration,
            status: 'confirmed'
        };

        setShowProcessingModal(true);

        // Simulate payment delay then create booking
        setTimeout(() => {
            createBooking(bookingPayload, {
                onSuccess: () => {
                    setShowProcessingModal(false);
                    setShowConfirmationModal(true);
                    // Clear context after successful booking
                    resetBooking();
                },
                onError: (error) => {
                    setShowProcessingModal(false);
                    console.error('Payment/Booking failed:', error);
                    alert('Transaction failed. Please try again.');
                }
            });
        }, 2000);
    };

    const handleViewReceipt = () => {
        setShowConfirmationModal(false);
        router.replace('/(user)/home'); // For now back to home as receipt screen might not be ready
    };

    const handleBackToHome = () => {
        setShowConfirmationModal(false);
        router.replace('/(user)/home');
    };

    const handleSaveCard = () => {
        // Here you would validate and save the card
        setShowAddCardModal(false);
        // Reset form
        setCardNumber('');
        setCardExpiry('');
        setCardCVC('');
        setCardHolderName('');
    };

    const formatCardNumber = (text) => {
        const cleaned = text.replace(/\s/g, '');
        const chunks = cleaned.match(/.{1,4}/g);
        return chunks ? chunks.join(' ') : cleaned;
    };

    const formatExpiry = (text) => {
        const cleaned = text.replace(/\//g, '');
        if (cleaned.length >= 2) {
            return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
        }
        return cleaned;
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select payment method</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Saved Cards */}
                {savedCards.map((card) => (
                    <TouchableOpacity
                        key={card.id}
                        style={styles.cardOption}
                        onPress={() => setSelectedCard(card.id)}
                    >
                        <View style={styles.cardInfo}>
                            <View style={styles.cardBrandContainer}>
                                {card.type === 'mastercard' ? (
                                    <View style={styles.mastercardLogo}>
                                        <View style={[styles.mastercardCircle, { backgroundColor: '#EB001B' }]} />
                                        <View style={[styles.mastercardCircle, { backgroundColor: '#F79E1B', marginLeft: -8 }]} />
                                    </View>
                                ) : (
                                    <View style={styles.visaLogo}>
                                        <Text style={styles.visaText}>VISA</Text>
                                    </View>
                                )}
                            </View>
                            <Text style={styles.cardNumber}>**** {card.last4}</Text>
                        </View>
                        <View style={[styles.radioButton, selectedCard === card.id && styles.radioButtonActive]}>
                            {selectedCard === card.id && <View style={styles.radioButtonInner} />}
                        </View>
                    </TouchableOpacity>
                ))}

                {/* Add Card Button */}
                <TouchableOpacity
                    style={styles.addCardButton}
                    onPress={() => setShowAddCardModal(true)}
                >
                    <Ionicons name="add-circle-outline" size={24} color="#235AFF" />
                    <Text style={styles.addCardText}>Add Card</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Pay Now Button */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.payButton} onPress={handlePayNow}>
                    <Text style={styles.payButtonText}>Pay Now</Text>
                </TouchableOpacity>
            </View>

            {/* Add New Card Modal */}
            <Modal
                visible={showAddCardModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowAddCardModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.addCardModal}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Card</Text>
                            <TouchableOpacity onPress={() => setShowAddCardModal(false)}>
                                <Ionicons name="close" size={24} color="#8F8F8F" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.formContainer}>
                            <Text style={styles.inputLabel}>Card Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="1234 5678 9012 3456"
                                value={cardNumber}
                                onChangeText={(text) => setCardNumber(formatCardNumber(text.replace(/\s/g, '')))}
                                keyboardType="numeric"
                                maxLength={19}
                            />

                            <View style={styles.rowInputs}>
                                <View style={styles.halfInput}>
                                    <Text style={styles.inputLabel}>MM/YY</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="MM/YY"
                                        value={cardExpiry}
                                        onChangeText={(text) => setCardExpiry(formatExpiry(text.replace(/\//g, '')))}
                                        keyboardType="numeric"
                                        maxLength={5}
                                    />
                                </View>
                                <View style={styles.halfInput}>
                                    <Text style={styles.inputLabel}>CVC</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="123"
                                        value={cardCVC}
                                        onChangeText={setCardCVC}
                                        keyboardType="numeric"
                                        maxLength={3}
                                        secureTextEntry
                                    />
                                </View>
                            </View>

                            <Text style={styles.inputLabel}>Card Holder Name</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="John Doe"
                                value={cardHolderName}
                                onChangeText={setCardHolderName}
                                autoCapitalize="words"
                            />
                        </View>

                        <TouchableOpacity style={styles.saveCardButton} onPress={handleSaveCard}>
                            <Text style={styles.saveCardButtonText}>Save Card</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Processing Payment Modal */}
            <Modal
                visible={showProcessingModal}
                transparent={true}
                animationType="fade"
            >
                <View style={styles.processingOverlay}>
                    <View style={styles.processingModal}>
                        <View style={styles.loadingCircle}>
                            <ActivityIndicator size="large" color="#235AFF" />
                        </View>
                        <Text style={styles.processingTitle}>Processing Your Payment...</Text>
                        <Text style={styles.processingSubtext}>Please wait while we complete your transaction.</Text>
                    </View>
                </View>
            </Modal>

            {/* Confirmation Modal */}
            <Modal
                visible={showConfirmationModal}
                transparent={true}
                animationType="fade"
            >
                <View style={styles.processingOverlay}>
                    <View style={styles.confirmationModal}>
                        <View style={styles.checkmarkCircle}>
                            <Ionicons name="checkmark" size={50} color={colors.white} />
                        </View>
                        <Text style={styles.confirmationTitle}>Your Appointment is Confirmed!</Text>
                        <Text style={styles.confirmationSubtext}>Thank you for your payment. We look forward to seeing you soon.</Text>

                        <TouchableOpacity style={styles.viewReceiptButton} onPress={handleViewReceipt}>
                            <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.backHomeButton} onPress={handleBackToHome}>
                            <Text style={styles.backHomeButtonText}>Back to Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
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
        paddingTop: 20,
        paddingBottom: 120,
    },
    cardOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    cardBrandContainer: {
        width: 50,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mastercardLogo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    mastercardCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    visaLogo: {
        backgroundColor: '#1A1F71',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    visaText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    cardNumber: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
        color: colors.black,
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
    addCardButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
        marginTop: 10,
        borderWidth: 2,
        borderColor: '#235AFF',
        borderStyle: 'dashed',
        gap: 10,
    },
    addCardText: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
        color: '#235AFF',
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
    payButton: {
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
    payButtonText: {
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
    addCardModal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    formContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
        color: colors.black,
        marginBottom: 8,
        marginTop: 15,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        fontFamily: 'Inter_400Regular',
        color: colors.black,
    },
    rowInputs: {
        flexDirection: 'row',
        gap: 15,
    },
    halfInput: {
        flex: 1,
    },
    saveCardButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    saveCardButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    processingOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    processingModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        marginHorizontal: 30,
        alignItems: 'center',
        width: '80%',
    },
    loadingCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F0F4FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    processingTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 10,
        textAlign: 'center',
    },
    processingSubtext: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        lineHeight: 20,
    },
    confirmationModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        marginHorizontal: 30,
        alignItems: 'center',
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
    confirmationTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 12,
        textAlign: 'center',
    },
    confirmationSubtext: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 20,
    },
    viewReceiptButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        paddingHorizontal: 50,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
        marginBottom: 12,
    },
    viewReceiptButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    backHomeButton: {
        backgroundColor: colors.white,
        paddingVertical: 18,
        paddingHorizontal: 50,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#235AFF',
    },
    backHomeButtonText: {
        color: '#235AFF',
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default PaymentMethod;
