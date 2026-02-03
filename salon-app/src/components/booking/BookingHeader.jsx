import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './styles';
import { colors } from '../../constants/colors';

const BookingHeader = ({ onBack }) => {
    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color={colors.black} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Date and time</Text>
            <View style={{ width: 40 }} />
        </View>
    );
};

export default BookingHeader;
