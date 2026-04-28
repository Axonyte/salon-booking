import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useMemo } from 'react';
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
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { updateBarberProfile } from '../../src/services/auth';
import { getBarberServices } from '../../src/services/barbers';
import { useQuery, useQueryClient } from '@tanstack/react-query';

const CompleteProfileStep2 = () => {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const { data: availableServices = [], isLoading: servicesLoading, error: servicesError } = useQuery({
        queryKey: ['branch-services', user?.branchId],
        queryFn: () => getBarberServices(user.branchId),
        enabled: !!user?.branchId,
    });

    const [selectedServices, setSelectedServices] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user && availableServices.length > 0) {
            if (user.services && user.services.length > 0) {
                // If user.services contains names (old logic), this might fail
                // But if it contains IDs (new logic/seeded data), it will work
                const preSelected = availableServices.filter(s =>
                    user.services.includes(s.id) || user.services.includes(s.name)
                );
                setSelectedServices(preSelected);
            }
        }
    }, [user, availableServices]);

    const toggleService = (service) => {
        if (selectedServices.find(s => s.id === service.id)) {
            setSelectedServices(selectedServices.filter(s => s.id !== service.id));
        } else {
            setSelectedServices([...selectedServices, service]);
        }
    };

    const removeService = (serviceId) => {
        setSelectedServices(selectedServices.filter(s => s.id !== serviceId));
    };

    const isServiceSelected = (serviceId) => {
        return selectedServices.find(s => s.id === serviceId) !== undefined;
    };

    const handleNext = async () => {
        if (selectedServices.length === 0) {
            Alert.alert('Error', 'Please select at least one service to continue.');
            return;
        }

        setLoading(true);
        try {
            await updateBarberProfile({
                services: selectedServices.map(s => s.id),
                onboardingStep: 3
            });

            await queryClient.refetchQueries({ queryKey: ['auth-status'] });
            router.push('/barber/complete-profile-step3');
        } catch (error) {
            console.error('Update Step 2 failed:', error);
            Alert.alert('Error', 'Failed to save services. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <View style={styles.stepIndicatorContainer}>
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                        <View style={styles.stepBar} />
                    </View>
                    <Text style={styles.stepText}>Step 2 Of 3</Text>
                </View>

                <TouchableOpacity onPress={() => router.push('/barber/complete-profile-step1')} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Complete Your Services Info</Text>

                {/* Services List */}
                <View style={styles.servicesContainer}>
                    {servicesLoading ? (
                        <View style={styles.centerContainer}>
                            <ActivityIndicator size="large" color={colors.primary || '#235AFF'} />
                            <Text style={styles.loadingText}>Fetching services...</Text>
                        </View>
                    ) : servicesError ? (
                        <View style={styles.centerContainer}>
                            <Text style={styles.errorText}>Failed to load services.</Text>
                            <TouchableOpacity onPress={() => queryClient.invalidateQueries({ queryKey: ['branch-services'] })}>
                                <Text style={styles.retryText}>Retry</Text>
                            </TouchableOpacity>
                        </View>
                    ) : availableServices.length === 0 ? (
                        <View style={styles.centerContainer}>
                            <Text style={styles.emptyText}>No services available for your branch.</Text>
                        </View>
                    ) : (
                        availableServices.map((service) => (
                            <TouchableOpacity
                                key={service.id}
                                style={styles.serviceItem}
                                onPress={() => toggleService(service)}
                            >
                                <View style={styles.serviceInfo}>
                                    <Text style={styles.serviceName}>
                                        {service.name} ({typeof service.duration === 'number' ? `${service.duration} Min` : service.duration})
                                    </Text>
                                    {service.description && (
                                        <Text style={styles.serviceDescription} numberOfLines={1}>
                                            {service.description}
                                        </Text>
                                    )}
                                </View>
                                <View style={[
                                    styles.checkbox,
                                    isServiceSelected(service.id) && styles.checkboxChecked
                                ]}>
                                    {isServiceSelected(service.id) && (
                                        <Ionicons name="checkmark" size={16} color={colors.white} />
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                {/* Selected Services Section */}
                {selectedServices.length > 0 && (
                    <View style={styles.selectedSection}>
                        <Text style={styles.selectedTitle}>Your Selected Services</Text>
                        <View style={styles.selectedServicesContainer}>
                            {selectedServices.map((service) => (
                                <View key={service.id} style={styles.selectedServicePill}>
                                    <Text style={styles.selectedServiceText}>{service.name}</Text>
                                    <TouchableOpacity
                                        onPress={() => removeService(service.id)}
                                        style={styles.removeButton}
                                    >
                                        <Ionicons name="close" size={16} color={colors.white} />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Footer with Next Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.nextButton,
                        (selectedServices.length === 0 || loading) && styles.nextButtonDisabled
                    ]}
                    onPress={handleNext}
                    disabled={selectedServices.length === 0 || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.nextButtonText}>Next</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 15,
        gap: 20,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: -5, // Align with left edge better
    },
    backButtonText: {
        fontSize: 18,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
        marginLeft: 5,
    },
    stepIndicatorContainer: {
        flexDirection: 'row',
        gap: 8,
        width: '40%',
    },
    stepBar: {
        flex: 1,
        height: 6,
        backgroundColor: '#D1DFFF', // Lighter blue for inactive
        borderRadius: 3,
    },
    stepBarActive: {
        backgroundColor: '#235AFF',
    },
    stepText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 30,
        fontFamily: 'Inter_700Bold',
    },
    servicesContainer: {
        marginBottom: 30,
        minHeight: 200,
    },
    centerContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    errorText: {
        fontSize: 14,
        color: '#FF3B30',
        fontFamily: 'Inter_400Regular',
        marginBottom: 10,
    },
    retryText: {
        fontSize: 14,
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
        textDecorationLine: 'underline',
    },
    emptyText: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
    },
    serviceItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        marginBottom: 12,
        backgroundColor: colors.white,
    },
    serviceInfo: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
        marginBottom: 4,
    },
    serviceDescription: {
        fontSize: 12,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    checkboxChecked: {
        backgroundColor: '#235AFF',
        borderColor: '#235AFF',
    },
    selectedSection: {
        marginTop: 10,
    },
    selectedTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    selectedServicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    selectedServicePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        paddingLeft: 16,
        paddingRight: 12,
        borderRadius: 20,
        gap: 8,
    },
    selectedServiceText: {
        fontSize: 14,
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    removeButton: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    nextButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#235AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    nextButtonDisabled: {
        backgroundColor: '#CCCCCC',
        shadowOpacity: 0,
        elevation: 0,
    },
    nextButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default CompleteProfileStep2;


