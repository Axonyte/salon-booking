import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import { salons } from '../../data/salons';
import SalonCard from './SalonCard';

const SalonList = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Nearby Salons</Text>
            {salons.map((salon) => (
                <SalonCard
                    key={salon.id}
                    {...salon}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        marginTop: 25,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
    },
});

export default SalonList;

