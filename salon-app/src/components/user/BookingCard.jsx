import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const BookingCard = ({ item, onCancel, onViewReceipt }) => (
    <View style={styles.card}>
        <View style={styles.cardHeader}>
            <Text style={styles.cardDate}>{item.date}</Text>
            {item.status === 'Cancelled' && (
                <Text style={styles.cancelledLabel}>Cancelled</Text>
            )}
        </View>
        <View style={styles.cardContent}>
            <Image source={{ uri: item.image }} style={styles.salonImage} />
            <View style={styles.salonInfo}>
                <Text style={styles.salonName}>{item.salonName}</Text>
                <Text style={styles.salonLocation}>{item.location}</Text>
                <Text style={styles.servicesText}>Services: {item.services}</Text>
            </View>
        </View>
        {item.status === 'Upcoming' && (
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => onCancel(item.id)}
                >
                    <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.viewReceiptButton}
                    onPress={onViewReceipt}
                >
                    <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
                </TouchableOpacity>
            </View>
        )}
        {item.status === 'Completed' && (
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={[styles.viewReceiptButton, { flex: 1 }]}
                    onPress={onViewReceipt}
                >
                    <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
                </TouchableOpacity>
            </View>
        )}
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 15,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardDate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    cancelledLabel: {
        fontSize: 12,
        color: '#FF6347',
        fontFamily: 'Inter_500Medium',
    },
    cardContent: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    salonImage: {
        width: 80,
        height: 80,
        borderRadius: 15,
    },
    salonInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    salonName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 4,
    },
    salonLocation: {
        fontSize: 12,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        marginBottom: 4,
    },
    servicesText: {
        fontSize: 12,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#2C5FFF',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    viewReceiptButton: {
        flex: 1,
        backgroundColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    viewReceiptButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default BookingCard;
