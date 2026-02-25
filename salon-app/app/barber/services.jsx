import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarberBottomNav from '../../src/components/barber/BottomNav';
import ServiceCard from '../../src/components/barber/ServiceCard';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { getBarberServices, updateBarberProfile } from '../../src/services/barbers';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';

const BarberServices = () => {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    // The `loading` state is no longer needed as `removeServiceMutation.isPending` will be used.

    // Fetch all services for the barber's branch
    const { data: branchServices = [], isLoading: servicesLoading } = useQuery({
        queryKey: ['branch-services', user?.branchId],
        queryFn: () => getBarberServices(user.branchId),
        enabled: !!user?.branchId,
    });

    // Map barber's service IDs to actual service objects
    const services = useMemo(() => {
        if (!user?.services || !branchServices.length) return [];
        return branchServices.filter(s => user.services.includes(s.id));
    }, [user?.services, branchServices]);

    const removeServiceMutation = useMutation({
        mutationFn: async (serviceId) => {
            const currentServices = user?.services || [];
            const updatedServices = currentServices.filter(id => id !== serviceId);
            return updateBarberProfile(user.id, { services: updatedServices });
        },
        onMutate: async (serviceId) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['auth-status'] });

            // Snapshot the previous value
            const previousAuthStatus = queryClient.getQueryData(['auth-status']);

            // Optimistically update to the new value
            if (previousAuthStatus?.user) {
                queryClient.setQueryData(['auth-status'], {
                    ...previousAuthStatus,
                    user: {
                        ...previousAuthStatus.user,
                        services: previousAuthStatus.user.services?.filter(id => id !== serviceId) || []
                    }
                });
            }

            return { previousAuthStatus };
        },
        onError: (err, serviceId, context) => {
            // Rollback to the previous value if mutation fails
            if (context?.previousAuthStatus) {
                queryClient.setQueryData(['auth-status'], context.previousAuthStatus);
            }
            console.error('Error removing service:', err);
            Alert.alert('Error', 'Failed to remove service. Please try again.');
        },
        onSettled: () => {
            // Always refetch after error or success to throw away optimistic update and sync with server
            queryClient.invalidateQueries({ queryKey: ['auth-status'] });
        },
        onSuccess: () => {
            Alert.alert('Success', 'Service removed successfully.');
        }
    });

    const handleRemoveService = (serviceId) => {
        Alert.alert(
            "Remove Service",
            "Are you sure you want to remove this service from your profile?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Remove",
                    style: "destructive",
                    onPress: () => removeServiceMutation.mutate(serviceId)
                }
            ]
        );
    };

    const handleManageServices = () => {
        router.push('/barber/manage-services');
    };

    if (servicesLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary || '#235AFF'} />
                </View>
                <BarberBottomNav activeRoute="/barber/services" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Services</Text>
                <TouchableOpacity
                    style={styles.manageButton}
                    onPress={handleManageServices}
                >
                    <Text style={styles.manageButtonText}>Manage Services</Text>
                </TouchableOpacity>
            </View>

            {/* Services List */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {services.length > 0 ? (
                    services.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={{
                                ...service,
                                duration: `${service.duration} Min`
                            }}
                            onRemove={() => handleRemoveService(service.id)}
                        />
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No services added yet.</Text>
                        <Text style={styles.emptySubText}>Tap &quot;Manage Services&quot; to add some!</Text>
                    </View>
                )}
            </ScrollView>

            <BarberBottomNav activeRoute="/barber/services" />

            {/* Loading Overlay */}
            {removeServiceMutation.isPending && (
                <View style={styles.overlay}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    manageButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    manageButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    scrollContent: {
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 8,
    },
    emptySubText: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
});

export default BarberServices;


