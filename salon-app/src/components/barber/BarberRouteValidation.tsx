import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from './../../hooks/useAuth';

export const BarberRouteValidation = ({ children }: { children: React.ReactNode }) => {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (isLoading || !user) return;

        if (user.userType?.toUpperCase() === 'BARBER') {
            const onboardingStep = user.onboardingStep || 1;
            const isOnboarded = user.isOnboarded || onboardingStep >= 4;
            const currentPath = segments.join('/');

            if (!isOnboarded) {
                const currentStepMatch = currentPath.match(/complete-profile-step(\d+)/);
                let isAllowed = false;

                if (currentStepMatch) {
                    const currentStepNumber = parseInt(currentStepMatch[1], 10);
                    if (currentStepNumber <= onboardingStep) {
                        isAllowed = true;
                    }
                }

                if (!isAllowed) {
                    const targetStep = `complete-profile-step${onboardingStep > 3 ? 3 : onboardingStep}`;
                    const targetPath = `barber/${targetStep}`;
                    if (currentPath !== targetPath) {
                        router.replace(`/${targetPath}` as any);
                    }
                }
            } else {
                // Already onboarded
                // We check if the current path includes complete-profile-step.
                // However, we avoid redirecting immediately on complete-profile-step3
                // to allow the completion alert and its manual redirection to work without race conditions.
                if (currentPath.includes('complete-profile-step') && !currentPath.includes('complete-profile-step3')) {
                    router.replace('/barber/dashboard');
                }
            }
        }
    }, [user, isLoading, segments, router]);

    return <>{children}</>;
};

export default BarberRouteValidation;
