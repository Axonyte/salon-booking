import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const BarberBookingDetail = () => {
    const router = useRouter();
    const { id, customerName, customerImage, status } = useLocalSearchParams();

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
                    <Image
                        source={{ uri: customerImage || 'https://images.unsplash.com/photo-1599351431247-f10b21ce5037?q=80&w=2544&auto=format&fit=crop' }}
                        style={styles.avatar}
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
        paddingHorizontal: 25,
        paddingBottom: 120,
    },
    customerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        gap: 15,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    customerName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    infoSection: {
        gap: 20,
        marginVertical: 10,
    },
    infoItem: {
        gap: 6,
    },
    infoLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    infoValue: {
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    sectionDivider: {
        height: 1,
        backgroundColor: '#F5F5F5',
        marginVertical: 20,
    },
    section: {
        gap: 12,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 5,
    },
    paymentMethod: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    paymentSub: {
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
    },
    priceItem: {
        fontSize: 16,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    priceAmount: {
        fontSize: 16,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        paddingTop: 10,
    },
    totalLabel: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberBookingDetail;
