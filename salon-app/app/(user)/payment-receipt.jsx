import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const PaymentReceipt = () => {
    const router = useRouter();

    const receiptData = {
        salon: 'Hair Avenue',
        customerName: 'John Doe',
        phone: '+1 123 456 789',
        date: 'September 10, 2024',
        time: '9:30 AM',
        stylist: 'Any',
        services: [
            { name: 'Hair Cut', price: 10.00 },
            { name: 'Hair Wash', price: 5.00 },
        ],
        discount: 3.00,
        total: 12.00
    };

    const handleDownloadReceipt = async () => {
        const html = `
            <html>
                <head>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
                    <style>
                        body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
                        .header { text-align: center; margin-bottom: 40px; }
                        .receipt-card { background: #fff; border: 1px solid #eee; border-radius: 10px; padding: 20px; margin-bottom: 20px; }
                        .row { display: flex; justify-content: space-between; margin-bottom: 15px; }
                        .label { color: #8F8F8F; font-size: 14px; }
                        .value { font-weight: bold; font-size: 14px; }
                        .divider { border-top: 1px solid #eee; margin: 20px 0; }
                        .total { font-size: 20px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Receipt</h1>
                    </div>
                    <div class="receipt-card">
                        <div class="row"><span class="label">Salon</span><span class="value">${receiptData.salon}</span></div>
                        <div class="row"><span class="label">Customer Name</span><span class="value">${receiptData.customerName}</span></div>
                        <div class="row"><span class="label">Phone</span><span class="value">${receiptData.phone}</span></div>
                        <div class="row"><span class="label">Booking Date</span><span class="value">${receiptData.date}</span></div>
                        <div class="row"><span class="label">Booking Time</span><span class="value">${receiptData.time}</span></div>
                        <div class="row"><span class="label">Stylist</span><span class="value">${receiptData.stylist}</span></div>
                    </div>
                    <div class="receipt-card">
                        ${receiptData.services.map(s => `
                            <div class="row">
                                <span class="label">${s.name}</span>
                                <span class="value">$${s.price.toFixed(2)}</span>
                            </div>
                        `).join('')}
                        <div class="row">
                            <span class="label">Discount</span>
                            <span class="value" style="color: #00BFA5">-$${receiptData.discount.toFixed(2)}</span>
                        </div>
                        <div class="divider"></div>
                        <div class="row total">
                            <span>Total</span>
                            <span>$${receiptData.total.toFixed(2)}</span>
                        </div>
                    </div>
                </body>
            </html>
        `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri);
            }
        } catch (error) {
            console.error('Error generating PDF:', error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Receipt</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Main Info Card */}
                <View style={styles.receiptCard}>
                    {[
                        { label: 'Salon', value: receiptData.salon },
                        { label: 'Customer Name', value: receiptData.customerName },
                        { label: 'Phone', value: receiptData.phone },
                        { label: 'Booking Date', value: receiptData.date },
                        { label: 'Booking Time', value: receiptData.time },
                        { label: 'Stylist', value: receiptData.stylist },
                    ].map((item, index) => (
                        <View key={index} style={styles.receiptRow}>
                            <Text style={styles.rowLabel}>{item.label}</Text>
                            <Text style={styles.rowValue}>{item.value}</Text>
                        </View>
                    ))}
                </View>

                {/* Billing Details Card */}
                <View style={[styles.receiptCard, { marginTop: 15 }]}>
                    {receiptData.services.map((service, index) => (
                        <View key={index} style={styles.receiptRow}>
                            <Text style={styles.rowLabel}>{service.name}</Text>
                            <Text style={styles.servicePrice}>${service.price.toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.receiptRow}>
                        <Text style={styles.rowLabel}>Discount</Text>
                        <Text style={styles.discountText}>$3.00</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Footer Download Button */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.downloadButton} onPress={handleDownloadReceipt}>
                    <Text style={styles.downloadButtonText}>Download Receipt</Text>
                </TouchableOpacity>
            </View>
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
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 100,
    },
    receiptCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 20,
        // Using light shadow/border to match design
        borderWidth: 1,
        borderColor: '#F8F9FA',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    receiptRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    rowLabel: {
        fontSize: 14,
        color: '#0B0C15',
        fontFamily: 'Inter_400Regular',
    },
    rowValue: {
        fontSize: 14,
        color: '#939393',
        fontFamily: 'Inter_400Regular',
    },
    servicePrice: {
        fontSize: 14,
        color: '#939393',
        fontFamily: 'Inter_400Regular',
    },
    discountText: {
        fontSize: 14,
        color: '#939393',
        fontFamily: 'Inter_400Regular',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: 35,
        backgroundColor: colors.white,
    },
    downloadButton: {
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
    downloadButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default PaymentReceipt;
