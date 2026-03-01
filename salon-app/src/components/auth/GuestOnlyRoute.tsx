import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';

interface GuestOnlyRouteProps {
    children: React.ReactNode;
}

const GuestOnlyRoute: React.FC<GuestOnlyRouteProps> = ({ children }) => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (isLoading) return;

        if (isAuthenticated) {
            // Check if unverified customer is on OTP screen
            const isCustomer = user?.userType?.toUpperCase() === 'CUSTOMER';
            const isUnverified = user?.isVerified === false;
            const isOtpScreen = segments[segments.length - 1] === 'otp-verification';

            if (isCustomer && isUnverified && isOtpScreen) {
                // Stay on OTP screen
                return;
            }

            // User is already logged in, redirect away from guest screens
            const userType = user?.userType?.toUpperCase();

            if (userType === 'BARBER') {
                console.log("[GuestOnlyRoute] Authenticated Barber detected, redirecting to dashboard");
                router.replace('/barber/dashboard');
            } else {
                console.log("[GuestOnlyRoute] Authenticated Customer detected, redirecting to home");
                router.replace('/home');
            }
        }
    }, [isAuthenticated, user, isLoading, segments, router]);

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary || '#235AFF'} />
            </View>
        );
    }

    // Only render children if NOT authenticated
    // OR if it's an unverified customer on the OTP screen
    const isCustomer = user?.userType?.toUpperCase() === 'CUSTOMER';
    const isUnverified = user?.isVerified === false;
    const isOtpScreen = segments[segments.length - 1] === 'otp-verification';

    if (isAuthenticated && !(isCustomer && isUnverified && isOtpScreen)) return null;

    return <>{children}</>;
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});

export default GuestOnlyRoute;
