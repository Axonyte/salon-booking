import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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

const BookingSummary = () => {
    const router = useRouter();

    // Mock data - in real app, this would come from backend
    const booking = {
        customerName: 'John Smith',
        customerImage: 'https://randomuser.me/api/portraits/men/1.jpg',
        services: ['Hair Styling', 'Hair Wash', 'Hair Wash'],
        date: '12-21-2025',
        time: '09:00 AM',
        bookingDate: 'Wed, Sep 10 at 9:30 AM',
        stylist: 'Any stylist - 40 Mins',
    };

    const handleCancelBooking = () => {
        // In real app, show confirmation modal and cancel booking
        console.log('Cancel booking');
        router.back();
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.canGoBack() && router.back()}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking summary</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Customer Card */}
                <View style={styles.customerCard}>
                    <View style={styles.customerInfo}>
                        <Image
                            source={{ uri: booking.customerImage }}
                            style={styles.customerImage}
                        />
                        <Text style={styles.customerName}>{booking.customerName}</Text>
                    </View>
                    <View style={styles.bookingInfo}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Date</Text>
                            <Text style={styles.infoValue}>{booking.date}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Time</Text>
                            <Text style={styles.infoValue}>{booking.time}</Text>
                        </View>
                    </View>
                    <View style={styles.servicesContainer}>
                        {booking.services.map((service, index) => (
                            <View key={index} style={styles.serviceTag}>
                                <Text style={styles.serviceText}>{service}</Text>
                            </View>
                        ))}
                    </View>
                    <View style={styles.separator} />
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={handleCancelBooking}
                    >
                        <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                    </TouchableOpacity>
                </View>

                {/* Booking Details */}
                <View style={styles.detailsSection}>
                    <Text style={styles.sectionTitle}>Booking details</Text>

                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Date</Text>
                        <Text style={styles.detailValue}>{booking.bookingDate}</Text>
                    </View>

                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Stylist</Text>
                        <Text style={styles.detailValue}>{booking.stylist}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: colors.white,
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
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    placeholder: {
        width: 40,
    },
    scrollContent: {
        padding: 20,
    },
    customerCard: {
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
    },
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        gap: 12,
    },
    customerImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    customerName: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    bookingInfo: {
        marginBottom: 15,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    infoLabel: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'Inter_400Regular',
    },
    infoValue: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
    servicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    serviceTag: {
        backgroundColor: '#F0F0F0',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    serviceText: {
        fontSize: 12,
        color: '#235AFF',
        fontFamily: 'Inter_500Medium',
    },
    separator: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 15,
        borderStyle: 'dashed',
    },
    cancelButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    detailsSection: {
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 20,
        fontFamily: 'Inter_700Bold',
    },
    detailItem: {
        marginBottom: 16,
    },
    detailLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
        fontFamily: 'Inter_400Regular',
    },
    detailValue: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
});

export default BookingSummary;


