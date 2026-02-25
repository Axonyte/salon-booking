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

const BarberBookingDetail = () => {
    const router = useRouter();
    const { customerName, customerImage } = useLocalSearchParams();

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
                        imageKey={customerImage}
                        style={styles.avatar}
                        fallback={<Image
                            source={{ uri: 'https://images.unsplash.com/photo-1599351431247-f10b21ce5037?q=80&w=2544&auto=format&fit=crop' }}
                            style={styles.avatar}
                        />}
                    />
                    <Text style={styles.customerName}>{customerName || 'John Smith'}</Text>
                </View>

                {/* Booking Details */}
                <View style={styles.infoSection}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Date</Text>
                        <Text style={styles.infoValue}>Wed, Sep 10 at 9:30 AM</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Stylist</Text>
                        <Text style={styles.infoValue}>John Smith - Any stylist - 40 Mins</Text>
                    </View>
                </View>

                <View style={styles.sectionDivider} />

                {/* Payment Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Payment</Text>
                    <Text style={styles.paymentMethod}>Pay Online Now</Text>
                    <Text style={styles.paymentSub}>Secure your booking instantly</Text>
                </View>

                <View style={styles.sectionDivider} />

                {/* Pricing Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Pricing Details</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceItem}>Hair Cut</Text>
                        <Text style={styles.priceAmount}>$10.00</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceItem}>Hair Wash</Text>
                        <Text style={styles.priceAmount}>$5.00</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceItem}>Discount</Text>
                        <Text style={styles.priceAmount}>$3.00</Text>
                    </View>

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>$12.00</Text>
                    </View>
                </View>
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
});

export default BarberBookingDetail;
