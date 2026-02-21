import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';

interface ProtectedRouteProps {
    children: React.ReactNode;
    role?: 'CUSTOMER' | 'BARBER';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
    const { user, isAuthenticated, isLoading, isFetching } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (isLoading || isFetching) return;

        if (!isAuthenticated) {
            // Not logged in -> Redirect to role selection
            console.log("[ProtectedRoute] Not authenticated, redirecting to role selection");
            router.replace('/auth/role-selection');
            return;
        }

        // Check if customer needs verification
        const isCustomer = user?.userType?.toUpperCase() === 'CUSTOMER';
        const isUnverified = user?.isVerified === false;
        const isOtpScreen = segments[segments.length - 1] === 'otp-verification';

        if (isCustomer && isUnverified && !isOtpScreen) {
            console.log("[ProtectedRoute] Unverified customer, redirecting to OTP verification");
            router.replace({
                pathname: '/auth/otp-verification' as any,
                params: { email: user.email, type: 'signup' }
            });
            return;
        }

        // Check if role matches if provided
        if (role && user?.userType?.toUpperCase() !== role) {
            console.log(`[ProtectedRoute] Role mismatch. Expected ${role}, got ${user?.userType}`);
            // Redirect to their respective home
            if (user?.userType?.toUpperCase() === 'BARBER') {
                router.replace('/barber/dashboard');
            } else {
                router.replace('/home');
            }
            return;
        }

        // --- BARBER ONBOARDING REDIRECTION ---
        if (user?.userType?.toUpperCase() === 'BARBER' && user?.isOnboarded === false) {
            const currentPath = segments.join('/');
            const segmentsAny = segments as any;
            const isOnboardingPage = segmentsAny.includes('barber') && segmentsAny.some((s: string) => s.startsWith('complete-profile-step'));

            // Determine last incomplete step using the dedicated onboardingStep field
            const onboardingStep = user.onboardingStep || 1;

            // Allow navigation to any step <= onboardingStep
            const currentStepMatch = currentPath.match(/complete-profile-step(\d+)/);
            if (currentStepMatch) {
                const currentStepNumber = parseInt(currentStepMatch[1], 10);
                if (currentStepNumber <= onboardingStep) {
                    // Allow the user to stay on this step or go back
                    return;
                }
            }

            // If they are on a forward step or not on an onboarding page at all, redirect to onboardingStep
            const targetStep = `complete-profile-step${onboardingStep > 3 ? 3 : onboardingStep}`;
            const targetPath = `barber/${targetStep}`;

            if (currentPath !== targetPath) {
                console.log(`[ProtectedRoute] Barber not onboarded, redirecting to Step ${onboardingStep}`);
                router.replace(`/${targetPath}` as any);
                return;
            }
        }

    }, [isAuthenticated, user, isLoading, isFetching, segments, role]);

    if (isLoading || isFetching) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary || '#235AFF'} />
            </View>
        );
    }

    // Only render children if authenticated and (if customer) verified OR on OTP screen
    const isCustomer = user?.userType?.toUpperCase() === 'CUSTOMER';
    const isUnverified = user?.isVerified === false;
    const isOtpScreen = segments[segments.length - 1] === 'otp-verification';

    if (!isAuthenticated) return null;
    if (isCustomer && isUnverified && !isOtpScreen) return null;
    if (role && user?.userType?.toUpperCase() !== role) return null;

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

export default ProtectedRoute;
