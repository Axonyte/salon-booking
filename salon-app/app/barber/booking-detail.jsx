import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import SignedImage from '../../src/components/common/SignedImage';
import { useBarberBookingDetail } from '../../src/hooks/barber/useBarberBookingDetail';
import { updateBookingStatusGeneric } from '../../src/services/bookings';
import { ActivityIndicator, Alert } from 'react-native';

const BarberBookingDetail = () => {
    const router = useRouter();
    const { id, customerName: paramCustomerName, customerImage: paramCustomerImage } = useLocalSearchParams();

    const { data: booking, isLoading, refetch } = useBarberBookingDetail(id);

    const handleCompleteBooking = async () => {
        try {
            await updateBookingStatusGeneric(id, 'completed');
            Alert.alert('Success', 'Booking marked as completed');
            refetch();
        } catch (error) {
            console.error('Error completing booking:', error);
            Alert.alert('Error', 'Failed to complete booking. Please try again.');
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
                <View style={styles.centerContainer}>
                    <Text>Booking not found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const customer = booking.customerId || {};
    const customerFullName = customer.name || customer.full_name || paramCustomerName || 'John Smith';
    const customerAvatar = customer.avatar || paramCustomerImage;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking Detail</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Customer Section */}
                <View style={styles.customerRow}>
                    <SignedImage
                        imageKey={customerAvatar}
                        style={styles.avatar}
                        fallback={<Image
                            source={{ uri: 'https://images.unsplash.com/photo-1599351431247-f10b21ce5037?q=80&w=2544&auto=format&fit=crop' }}
                            style={styles.avatar}
                        />}
                    />
                    <Text style={styles.customerName}>{customerFullName}</Text>
                </View>

                {/* Booking Details */}
                <View style={styles.infoSection}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Date</Text>
                        <Text style={styles.infoValue}>
                            {new Date(booking.bookingDate).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                            })} at {booking.startTime}
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Stylist</Text>
                        <Text style={styles.infoValue}>
                            {booking.barberId?.name || 'Assigned Stylist'} - {booking.totalDuration} Mins
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Status</Text>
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

                <View style={styles.sectionDivider} />

                {/* Services Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Services</Text>
                    {booking.services?.map((service, index) => (
                        <View key={index} style={styles.priceRow}>
                            <Text style={styles.priceItem}>{service.name}</Text>
                            <Text style={styles.priceAmount}>${service.price.toFixed(2)}</Text>
                        </View>
                    ))}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>${booking.services?.reduce((sum, s) => sum + s.price, 0).toFixed(2) || '0.00'}</Text>
                    </View>
                </View>

                {booking.status === 'confirmed' && (
                    <TouchableOpacity
                        style={styles.completeButton}
                        onPress={handleCompleteBooking}
                    >
                        <Text style={styles.completeButtonText}>Complete Booking</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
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
        paddingBottom: 40,
    },
    customerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 10,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 15,
        backgroundColor: '#F5F5F5',
    },
    customerName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    infoSection: {
        marginBottom: 10,
    },
    infoItem: {
        marginBottom: 20,
    },
    infoLabel: {
        fontSize: 14,
        color: colors.secondary,
        marginBottom: 5,
        fontFamily: 'Inter_400Regular',
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    sectionDivider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: 10,
        marginBottom: 25,
    },
    section: {
        marginBottom: 25,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    paymentMethod: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 5,
        fontFamily: 'Inter_600SemiBold',
    },
    paymentSub: {
        fontSize: 14,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    priceItem: {
        fontSize: 16,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    priceAmount: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Inter_700Bold',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    completeButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#235AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    completeButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberBookingDetail;
