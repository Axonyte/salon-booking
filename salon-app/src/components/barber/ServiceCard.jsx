import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const ServiceCard = ({ service, onRemove }) => (
    <View style={styles.serviceCard}>
        <View style={styles.serviceLeft}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <View style={styles.durationBadge}>
                <Text style={styles.durationText}>{service.duration}</Text>
            </View>
        </View>
        <TouchableOpacity
            style={styles.removeButton}
            onPress={() => onRemove(service.id)}
        >
            <Ionicons name="trash-outline" size={16} color={colors.white} />
            <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
    serviceCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
    },
    serviceLeft: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 8,
        fontFamily: 'Inter_600SemiBold',
    },
    durationBadge: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 4,
        paddingHorizontal: 12,
        alignSelf: 'flex-start',
    },
    durationText: {
        fontSize: 12,
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    removeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FF3B30',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 14,
        gap: 6,
    },
    removeButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
});

export default ServiceCard;
