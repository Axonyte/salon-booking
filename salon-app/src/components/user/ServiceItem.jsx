import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';

const ServiceItem = ({ name }) => {
    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                {/* Placeholder for icon */}
            </View>
            <Text style={styles.text}>{name || "Service"}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginRight: 20,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.lightGray,
        marginBottom: 5,
    },
    text: {
        fontSize: 14,
        color: colors.black,
    },
});

export default ServiceItem;

