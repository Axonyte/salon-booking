import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const Banner = () => {
    const bgimage = require('../../../assets/images/banner.png');

    return (
        <View style={styles.container}>
            <ImageBackground
                source={bgimage}
                style={styles.banner}
                resizeMode="cover"
                imageStyle={{ width: '100%', height: '100%' }}
            >
                <View style={styles.overlay} />
                <View style={styles.content}>
                    <View style={styles.textContainer}>
                        <Text style={styles.morningSpecial}>Morning Special!</Text>
                        <Text style={styles.discount}>Get 20% Off</Text>
                        <Text style={styles.subText}>on All Haircuts Between 9-10 AM.</Text>
                    </View>
                    <TouchableOpacity style={styles.button}>
                        <Text style={styles.buttonText}>Book Now</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        borderRadius: 15,
        overflow: 'hidden',
    },
    banner: {
        width: '100%',
        justifyContent: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        // backgroundColor: 'rgba(0,0,0,0.3)',
    },
    content: {
        padding: 20,
        flex: 1,
        justifyContent: 'space-between',
    },
    textContainer: {
        marginTop: 10,
    },
    morningSpecial: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    discount: {
        color: colors.white,
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 5,
    },
    subText: {
        color: colors.gray,
        fontSize: 12,
        marginTop: 5,
        fontWeight: '400',
    },
    button: {
        backgroundColor: colors.white,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 12,
    },
    buttonText: {
        color: colors.black,
        fontWeight: '500',
        fontSize: 12,
    },
});

export default Banner;

