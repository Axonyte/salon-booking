import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');
const SPLASH_DURATION = 2500; // Total duration before navigation

const SplashScreen = () => {
    const router = useRouter();

    // Animation values
    const backgroundScale = useRef(new Animated.Value(0)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        // Reset animation values to absolute zero for cold starts
        backgroundScale.setValue(0);
        logoOpacity.setValue(0);
        logoScale.setValue(0.3);

        const startAnimations = () => {
            Animated.parallel([
                // Background grows from center
                Animated.timing(backgroundScale, {
                    toValue: 1,
                    duration: 1200,
                    useNativeDriver: true,
                }),
                // Logo fades in and scales up (delayed start)
                Animated.sequence([
                    Animated.delay(800),
                    Animated.parallel([
                        Animated.timing(logoOpacity, {
                            toValue: 1,
                            duration: 700,
                            useNativeDriver: true,
                        }),
                        Animated.timing(logoScale, {
                            toValue: 1,
                            duration: 700,
                            useNativeDriver: true,
                        }),
                    ]),
                ]),
            ]).start();
        };

        // Small delay to ensure layout is ready after cold start
        const animationTimer = setTimeout(startAnimations, 100);

        // Navigate after animation completes
        const navigationTimer = setTimeout(() => {
            router.replace('/auth/role-selection');
        }, SPLASH_DURATION + 100);

        return () => {
            clearTimeout(animationTimer);
            clearTimeout(navigationTimer);
        };
    }, []);

    // Calculate the scale needed to cover the entire screen
    // Using diagonal to ensure full coverage
    const diagonal = Math.sqrt(width * width + height * height);
    const maxScale = diagonal / 100; // 100 is the initial circle size

    return (
        <View style={styles.container}>
            {/* Animated background circle */}
            <Animated.View
                style={[
                    styles.backgroundCircle,
                    {
                        transform: [
                            {
                                scale: backgroundScale.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, maxScale],
                                }),
                            },
                        ],
                    },
                ]}
            />

            {/* Animated logo text */}
            <Animated.View
                style={{
                    opacity: logoOpacity,
                    transform: [{ scale: logoScale }],
                }}
            >
                <Text style={styles.logoText}>Logo Here</Text>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff', // Fallback color
        justifyContent: 'center',
        alignItems: 'center',
    },
    backgroundCircle: {
        position: 'absolute',
        width: 100,
        height: 100,
        backgroundColor: '#235AFF',
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default SplashScreen;
