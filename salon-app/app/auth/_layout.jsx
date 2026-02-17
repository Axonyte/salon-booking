import { Stack } from 'expo-router';
import GuestOnlyRoute from '../../src/components/auth/GuestOnlyRoute';

export default function AuthLayout() {
    return (
        <GuestOnlyRoute>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="role-selection" />
                <Stack.Screen name="sign-up" />
                <Stack.Screen name="login" />
                <Stack.Screen name="forgot-password" />
                <Stack.Screen name="otp-verification" />
                <Stack.Screen name="reset-password" />
            </Stack>
        </GuestOnlyRoute>
    );
}


