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
        marginHorizontal: 15, // Adjusted to match general padding
        borderRadius: 15,
        overflow: 'hidden',
        backgroundColor: colors.gray, // Fallback background
    },
    banner: {
        width: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        // backgroundColor: 'rgba(0,0,0,0.1)', // Optional subtle overlay
    },
    content: {
        paddingTop: 15,
        paddingBottom: 20,
        paddingHorizontal: 15,
        alignItems: 'flex-start', // Centers text to the left
    },
    textContainer: {
        // No extra margins needed here as paddings are handled in content
    },
    morningSpecial: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    discount: {
        color: colors.white,
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 2,
        fontFamily: 'Inter_700Bold',
    },
    subText: {
        color: '#ffffff', // Slightly transparent white for better legibility
        fontSize: 12,
        marginTop: 2,
        fontWeight: '400',
        fontFamily: 'Inter_400Regular',
    },
    button: {
        backgroundColor: colors.white,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        marginTop: 15,
    },
    buttonText: {
        color: '#0B0C15',
        fontWeight: '600',
        fontSize: 12,
        fontFamily: 'Inter_600SemiBold',
    },
});

export default Banner;

