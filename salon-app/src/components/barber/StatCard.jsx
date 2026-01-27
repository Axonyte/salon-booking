import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const StatCard = ({ title, value, showButton = false, onPressButton }) => (
    <View style={styles.statCard}>
        <Text style={styles.statTitle}>{title}</Text>
        <Text style={styles.statValue}>{value}</Text>
        {showButton && (
            <TouchableOpacity
                style={styles.viewCalendarButton}
                onPress={onPressButton}
            >
                <Text style={styles.viewCalendarText}>View Calendar</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.white} />
            </TouchableOpacity>
        )}
    </View>
);

const styles = StyleSheet.create({
    statCard: {
        width: '48%',
        backgroundColor: colors.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#235AFF',
        padding: 15,
        minHeight: 120, // Ensure equal height
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    statTitle: {
        fontSize: 14,
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_400Regular',
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Inter_700Bold',
    },
    viewCalendarButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#235AFF',
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 10,
        alignSelf: 'flex-end',
        gap: 5,
    },
    viewCalendarText: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
});

export default StatCard;

