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
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    serviceLeft: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_700Bold',
    },
    durationBadge: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 10,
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
        backgroundColor: '#D90000', // Darker red from design
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 15,
        gap: 6,
    },
    removeButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default ServiceCard;
