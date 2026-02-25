import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';
import SignedImage from '../common/SignedImage';

const BookingCard = ({ item, onCancel, onViewDetails }) => (
    <View style={styles.card}>
        <View style={styles.cardHeader}>
            <Text style={styles.cardDate}>{item.date}</Text>
            {item.status === 'Cancelled' && (
                <Text style={styles.cancelledLabel}>Cancelled</Text>
            )}
        </View>
        <View style={styles.cardContent}>
            <SignedImage imageKey={item.image} style={styles.salonImage} />
            <View style={styles.salonInfo}>
                <Text style={styles.salonName}>{item.salonName}</Text>
                <Text style={styles.salonLocation}>{item.location}</Text>
                <Text style={styles.servicesText}>Services: {item.services}</Text>
            </View>
        </View>
        {item.status === 'Upcoming' && (
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={styles.outlinedButton}
                    onPress={() => onCancel(item.id)}
                >
                    <Text style={styles.outlinedButtonText}>Cancel Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.outlinedButton}
                    onPress={onViewDetails}
                >
                    <Text style={styles.outlinedButtonText}>View Details</Text>
                </TouchableOpacity>
            </View>
        )}
        {item.status === 'Completed' && (
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={[styles.outlinedButton, { flex: 1 }]}
                    onPress={onViewDetails}
                >
                    <Text style={styles.outlinedButtonText}>View Details</Text>
                </TouchableOpacity>
            </View>
        )}
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 12,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 6,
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
        marginTop: 15,
        flexDirection: 'row',
        gap: 12,
    },
    outlinedButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    outlinedButtonText: {
        color: '#235AFF',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default BookingCard;
