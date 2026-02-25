import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../src/hooks/useAuth';

const { width, height } = Dimensions.get('window');
const SPLASH_DURATION = 3500; // Total duration before navigation

const SplashScreen = () => {
    const router = useRouter();
    const { user, isAuthenticated, isLoading } = useAuth();

    // Animation values
    const backgroundScale = useRef(new Animated.Value(0)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.3)).current;

    const [animationFinished, setAnimationFinished] = useState(false);

    const [hasLanguage, setHasLanguage] = useState(false);
    const [isLangChecked, setIsLangChecked] = useState(false);

    useEffect(() => {
        const checkLanguage = async () => {
            const { getLanguage } = require('../src/utils/storage');
            const lang = await getLanguage();
            setHasLanguage(!!lang);
            setIsLangChecked(true);
        };
        checkLanguage();

        // ... (keep reset logic)
        backgroundScale.setValue(0);
        logoOpacity.setValue(0);
        logoScale.setValue(0.3);

        const startAnimations = () => {
            Animated.parallel([
                Animated.timing(backgroundScale, {
                    toValue: 1,
                    duration: 1200,
                    useNativeDriver: true,
                }),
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

        const animationTimer = setTimeout(startAnimations, 100);

        // Use SPLASH_DURATION to ensure consistent display time
        const navigationTimer = setTimeout(() => {
            setAnimationFinished(true);
        }, SPLASH_DURATION);

        return () => {
            clearTimeout(animationTimer);
            clearTimeout(navigationTimer);
        };
    }, [backgroundScale, logoOpacity, logoScale]);

    useEffect(() => {
        if (animationFinished && !isLoading && isLangChecked) {
            if (isAuthenticated) {
                if (user?.userType === 'CUSTOMER' && !user?.isVerified) {
                    router.replace({
                        pathname: '/auth/otp-verification',
                        params: { email: user.email, type: 'signup' }
                    });
                } else {
                    router.replace('/home');
                }
            } else {
                if (!hasLanguage) {
                    router.replace('/auth/language-selection');
                } else {
                    router.replace('/auth/role-selection');
                }
            }
        }
    }, [animationFinished, isLoading, isAuthenticated, user, hasLanguage, isLangChecked, router]);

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
