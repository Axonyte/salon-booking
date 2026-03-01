import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useRef } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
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
import SignedImage from '../../src/components/common/SignedImage';
import { useBarberBookingDetail } from '../../src/hooks/barber/useBarberBookingDetail';
import { useUserProfile } from '../../src/hooks/useUserProfile';
import { updateBookingStatusGeneric } from '../../src/services/bookings';

const BarberBookingDetail = () => {
    const router = useRouter();
    const { id, customerName: paramCustomerName, customerImage: paramCustomerImage } = useLocalSearchParams();

    const [showActionDeck, setShowActionDeck] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmConfig, setConfirmConfig] = useState({ title: '', message: '', status: '' });
    const [isUpdating, setIsUpdating] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(300)).current;

    const { data: booking, isLoading, refetch } = useBarberBookingDetail(id);

    // Fetch customer details if not fully populated in booking
    const customerId = booking?.customerId?.id || booking?.customerId;
    const { data: customerProfile } = useUserProfile(customerId, 'customer');

    const openActionDeck = () => {
        setShowActionDeck(true);
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    };

    const closeActionDeck = (callback) => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 300, duration: 250, useNativeDriver: true }),
        ]).start(() => {
            setShowActionDeck(false);
            if (callback) callback();
        });
    };

    const handleConfirmAction = (title, message, status) => {
        setConfirmConfig({ title, message, status });
        setShowConfirmModal(true);
    };

    const handleStatusUpdate = async () => {
        setIsUpdating(true);
        try {
            await updateBookingStatusGeneric(id, confirmConfig.status);
            setShowConfirmModal(false);
            closeActionDeck(() => {
                Alert.alert('Success', `Booking marked as ${confirmConfig.status}`);
                refetch();
            });
        } catch (error) {
            console.error('Error updating status:', error);
            Alert.alert('Error', 'Failed to update booking status. Please try again.');
        } finally {
            setIsUpdating(false);
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#235AFF" />
                </View>
            </SafeAreaView>
        );
    }

    if (!booking) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButtonBase}>
                        <Ionicons name="chevron-back" size={24} color={colors.black} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Booking Detail</Text>
                </View>
                <View style={styles.centerContainer}>
                    <Text style={styles.emptyText}>Booking not found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const customer = booking.customerId && typeof booking.customerId === 'object' ? booking.customerId : customerProfile || {};
    const customerFullName = customer.name || customer.full_name || paramCustomerName || 'Customer';
    const customerAvatar = customer.avatar || paramCustomerImage;


    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButtonBase}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking Detail</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Customer card */}
                <View style={styles.customerCard}>
                    <SignedImage
                        imageKey={customerAvatar}
                        style={styles.avatar}
                        fallback={<Image
                            source={{ uri: 'https://images.unsplash.com/photo-1599351431247-f10b21ce5037?q=80&w=2544&auto=format&fit=crop' }}
                            style={styles.avatar}
                        />}
                    />
                    <View style={styles.customerInfo}>
                        <Text style={styles.customerName}>{customerFullName}</Text>
                        <View style={[
                            styles.statusBadge,
                            { backgroundColor: booking.status === 'completed' ? '#E7F7EF' : booking.status === 'cancelled' ? '#FEECEB' : '#F0F4FF' }
                        ]}>
                            <Text style={[
                                styles.statusText,
                                { color: booking.status === 'completed' ? '#0D9488' : booking.status === 'cancelled' ? '#E11D48' : '#235AFF' }
                            ]}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Booking Details */}
                <Text style={styles.sectionTitle}>Booking details</Text>
                <View style={styles.detailsContainer}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Date</Text>
                        <Text style={styles.detailValue}>
                            {new Date(booking.bookingDate).toLocaleDateString('en-US', {
                                weekday: 'short', month: 'short', day: 'numeric'
                            })} at {booking.startTime}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Duration</Text>
                        <Text style={styles.detailValue}>{booking.totalDuration} Mins</Text>
                    </View>
                    {booking.notes && (
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Notes</Text>
                            <Text style={styles.detailValue}>{booking.notes}</Text>
                        </View>
                    )}
                </View>

                {/* Services Section */}
                <Text style={styles.sectionTitle}>Services</Text>
                <View style={styles.pricingContainer}>
                    {booking.services?.map((service, index) => (
                        <View key={index} style={styles.priceRow}>
                            <Text style={styles.priceLabel}>{service.name}</Text>
                            <Text style={styles.priceValue}>${service.price.toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${booking.services?.reduce((sum, s) => sum + s.price, 0).toFixed(2) || '0.00'}</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                {booking.status === 'confirmed' ? (
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={openActionDeck}
                    >
                        <Text style={styles.actionButtonText}>Take Action</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.statusFooter}>
                        <Text style={styles.statusFooterText}>This booking is {booking.status}</Text>
                    </View>
                )}
            </View>

            {/* Action Deck Modal */}
            <Modal
                visible={showActionDeck}
                transparent={true}
                animationType="none"
                onRequestClose={() => closeActionDeck()}
            >
                <TouchableWithoutFeedback onPress={() => closeActionDeck()}>
                    <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
                        <TouchableWithoutFeedback>
                            <Animated.View
                                style={[
                                    styles.actionDeck,
                                    { transform: [{ translateY: slideAnim }] }
                                ]}
                            >
                                <View style={styles.modalHandle} />
                                <TouchableOpacity
                                    style={styles.closeButtonDeck}
                                    onPress={() => closeActionDeck()}
                                >
                                    <Ionicons name="close" size={24} color="#8F8F8F" />
                                </TouchableOpacity>

                                <Text style={styles.deckTitle}>Booking Action</Text>
                                <Text style={styles.deckSubtitle}>What would you like to do with this booking?</Text>

                                <View style={styles.deckButtonRow}>
                                    <TouchableOpacity
                                        style={[styles.deckButton, styles.cancelButtonDeck]}
                                        onPress={() => handleConfirmAction(
                                            'Cancel Booking',
                                            'Are you sure you want to cancel this booking? This action cannot be undone.',
                                            'cancelled'
                                        )}
                                    >
                                        <Text style={styles.cancelButtonTextDeck}>Cancel Booking</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.deckButton, styles.completeButtonDeck]}
                                        onPress={() => handleConfirmAction(
                                            'Complete Booking',
                                            'Are you sure you want to mark this booking as complete?',
                                            'completed'
                                        )}
                                    >
                                        <Text style={styles.completeButtonTextDeck}>Complete Booking</Text>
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
                                        disabled={isUpdating}
                                    >
                                        <Text style={styles.confirmNoButtonText}>No, Stay</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.confirmButton, styles.confirmYesButton]}
                                        onPress={handleStatusUpdate}
                                        disabled={isUpdating}
                                    >
                                        {isUpdating ? (
                                            <ActivityIndicator size="small" color={colors.white} />
                                        ) : (
                                            <Text style={styles.confirmYesButtonText}>Yes, Proceed</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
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
    backButtonBase: {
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
    customerCard: {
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
        alignItems: 'center',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#F5F5F5',
    },
    customerInfo: {
        flex: 1,
        marginLeft: 15,
    },
    customerName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 4,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
        alignSelf: 'flex-start',
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginTop: 25,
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
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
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
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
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
    actionButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#235AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    actionButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    statusFooter: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    statusFooterText: {
        fontSize: 14,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    modalOverlayCenter: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionDeck: {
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
    closeButtonDeck: {
        position: 'absolute',
        top: 20,
        right: 20,
    },
    deckTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 8,
    },
    deckSubtitle: {
        fontSize: 14,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 30,
    },
    deckButtonRow: {
        gap: 12,
    },
    deckButton: {
        width: '100%',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButtonDeck: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#FF4141',
    },
    completeButtonDeck: {
        backgroundColor: '#235AFF',
    },
    cancelButtonTextDeck: {
        color: '#FF4141',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    completeButtonTextDeck: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    confirmModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 25,
        width: '85%',
        alignItems: 'center',
    },
    confirmTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 12,
    },
    confirmMessage: {
        fontSize: 15,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 25,
        lineHeight: 22,
    },
    confirmButtonRow: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    confirmButton: {
        flex: 1,
        paddingVertical: 15,
        borderRadius: 12,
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
        fontSize: 15,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    confirmYesButtonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberBookingDetail;
