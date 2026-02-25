import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';
import SignedImage from '../common/SignedImage';

const BarberCard = ({ barber, isSelected, onPress }) => (
    <TouchableOpacity
        style={[styles.barberCard, isSelected && styles.selectedBarberCard]}
        onPress={onPress}
    >
        <SignedImage imageKey={barber.image} style={styles.barberImage} />
        <View style={styles.barberInfo}>
            <Text style={styles.barberName}>{barber.name}</Text>
            <Text style={styles.barberRole}>{barber.role}</Text>
        </View>
        {isSelected && (
            <Ionicons name="checkmark-circle" size={24} color="#235AFF" />
        )}
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    barberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    selectedBarberCard: {
        borderColor: '#235AFF',
        backgroundColor: '#F7F9FF',
    },
    barberImage: {
        width: 50,
        height: 50,
        borderRadius: 12,
        marginRight: 15,
    },
    barberInfo: {
        flex: 1,
    },
    barberName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 4,
        fontFamily: 'Inter_600SemiBold',
    },
    barberRole: {
        fontSize: 13,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
});

export default BarberCard;

