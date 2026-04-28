import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from './../../hooks/useAuth';

export const BarberRouteValidation = ({ children }: { children: React.ReactNode }) => {
    const { user, isLoading, isFetching } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (isLoading || isFetching || !user) return;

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
                // Already onboarded - handle redirects from onboarding pages to dashboard
                // We only redirect if they are on a "complete-profile-stepX" screen that IS NOT step 3
                // Step 3 is skipped to allow its own handleComplete to transition to onboarding-completion

                const isStep1 = (segments as string[]).includes('complete-profile-step1');
                const isStep2 = (segments as string[]).includes('complete-profile-step2');
                const isStep3 = (segments as string[]).includes('complete-profile-step3');
                const isCompletionScreen = (segments as string[]).includes('onboarding-completion');

                if (isStep1 || isStep2) {
                    router.replace('/barber/dashboard');
                } else if (isStep3 || isCompletionScreen) {
                    // Explicitly allow these screens even when onboarded 
                    // to support the final transition flow
                }
            }
        }
    }, [user, isLoading, segments, router]);

    return <>{children}</>;
};

export default BarberRouteValidation;
