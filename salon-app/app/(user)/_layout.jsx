import { Slot } from 'expo-router';
import ProtectedRoute from '../../src/components/auth/ProtectedRoute';

export default function UserLayout() {
    return (
        <ProtectedRoute role="CUSTOMER">
            <Slot />
        </ProtectedRoute>
    );
}
