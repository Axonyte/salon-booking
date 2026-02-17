import { Stack } from 'expo-router';
import ProtectedRoute from '../../src/components/auth/ProtectedRoute';

export default function BarberLayout() {
    return (
        <ProtectedRoute role="BARBER">
            <Stack
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen name="complete-profile-step1" />
                <Stack.Screen name="complete-profile-step2" />
                <Stack.Screen name="complete-profile-step3" />
                <Stack.Screen name="dashboard" />
                <Stack.Screen name="bookings" />
                <Stack.Screen name="services" />
                <Stack.Screen name="manage-services" />
                <Stack.Screen name="profile" />
                <Stack.Screen name="calendar-day-view" />
                <Stack.Screen name="booking-summary" />
                <Stack.Screen name="booking-detail" />
            </Stack>
        </ProtectedRoute>
    );
}


