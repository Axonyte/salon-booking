import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';

const ServiceCard = ({ service }) => (
    <View style={styles.serviceCard}>
        <View>
            <Text style={styles.serviceName}>{service.name}</Text>
            <View style={styles.serviceDetailsRow}>
                <Text style={styles.servicePrice}>{service.price}</Text>
                <View style={styles.timeRow}>
                    <Ionicons name="time-outline" size={14} color={colors.secondary} />
                    <Text style={styles.serviceDuration}>{service.duration}</Text>
                </View>
            </View>
        </View>
    </View>
);

const styles = StyleSheet.create({
    serviceCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        marginBottom: 15,
        padding: 15,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 5,
        fontFamily: 'Inter_600SemiBold',
    },
    serviceDetailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    servicePrice: {
        fontSize: 14,
        color: colors.secondary,
        marginRight: 15,
        fontFamily: 'Inter_400Regular',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    serviceDuration: {
        fontSize: 14,
        color: colors.secondary,
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
    },
});

export default ServiceCard;

