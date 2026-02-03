import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BookingFooter = ({ selectedTime, onConfirm }) => {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <TouchableOpacity
                style={[
                    styles.appointmentButton,
                    !selectedTime && { opacity: 0.6 }
                ]}
                onPress={onConfirm}
                disabled={!selectedTime}
            >
                <Text style={styles.appointmentButtonText}>
                    {!selectedTime ? 'Select Start Time' : 'Confirm Appointment'}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default BookingFooter;
