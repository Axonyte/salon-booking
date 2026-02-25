import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';
import SignedImage from '../common/SignedImage';

const BookingCard = ({ booking, onPress, showButton = true }) => (
    <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
            <View style={styles.customerInfo}>
                <SignedImage
                    imageKey={booking.customerImage}
                    style={styles.customerImage}
                />
                <Text style={styles.customerName}>{booking.customerName}</Text>
            </View>
            <View style={styles.bookingDetails}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={styles.detailValue}>{booking.date}</Text>
                <Text style={styles.detailLabel}>Time</Text>
                <Text style={styles.detailValue}>{booking.time}</Text>
            </View>
        </View>

        <View style={styles.servicesContainer}>
            {booking.services.map((service, index) => (
                <View key={index} style={styles.serviceTag}>
                    <Text style={styles.serviceText}>{service}</Text>
                </View>
            ))}
        </View>

        {showButton && (
            <>
                <View style={styles.dottedSeparator} />
                <TouchableOpacity style={styles.viewDetailsButton} onPress={onPress}>
                    <Text style={styles.viewDetailsButtonText}>View Details</Text>
                </TouchableOpacity>
            </>
        )}
    </View>
);

const styles = StyleSheet.create({
    bookingCard: {
        backgroundColor: colors.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        padding: 15,
        marginBottom: 15,
    },
    bookingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    customerImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    customerName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    bookingDetails: {
        alignItems: 'flex-end',
    },
    detailLabel: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
        textAlign: 'right',
    },
    detailValue: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
        textAlign: 'right',
    },
    servicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    serviceTag: {
        backgroundColor: '#F0F4FF',
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    serviceText: {
        fontSize: 12,
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    dottedSeparator: {
        borderTopWidth: 1,
        borderTopColor: '#235AFF',
        borderStyle: 'dashed',
        marginVertical: 15,
        marginHorizontal: -15,
    },
    viewDetailsButton: {
        backgroundColor: '#235AFF',
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
    },
    viewDetailsButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default BookingCard;

