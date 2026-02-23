import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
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
import { getBarberServices, updateBarberProfile } from '../../src/services/barbers';
import { useQuery, useQueryClient } from '@tanstack/react-query';

const ManageServices = () => {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [loading, setLoading] = useState(false);

    // Available services with selection state
    const [availableServices, setAvailableServices] = useState([]);

    // Fetch all services for the barber's branch
    const { data: branchServices = [], isLoading: servicesLoading } = useQuery({
        queryKey: ['branch-services', user?.branchId],
        queryFn: () => getBarberServices(user.branchId),
        enabled: !!user?.branchId,
    });

    // Initialize selection state from user profile
    useEffect(() => {
        if (branchServices.length > 0) {
            const mapped = branchServices.map(service => ({
                ...service,
                selected: user?.services?.includes(service.id) || false
            }));
            setAvailableServices(mapped);
        }
    }, [branchServices, user?.services]);

    const toggleService = (serviceId) => {
        setAvailableServices(availableServices.map(service =>
            service.id === serviceId
                ? { ...service, selected: !service.selected }
                : service
        ));
    };

    const removeSelectedService = (serviceId) => {
        setAvailableServices(availableServices.map(service =>
            service.id === serviceId
                ? { ...service, selected: false }
                : service
        ));
    };

    const handleContinue = async () => {
        setLoading(true);
        try {
            const selectedIds = availableServices.filter(s => s.selected).map(s => s.id);
            await updateBarberProfile(user.id, { services: selectedIds });
            await queryClient.invalidateQueries({ queryKey: ['auth-status'] });
            setShowSuccessModal(true);
        } catch (error) {
            console.error('Error updating services:', error);
            Alert.alert('Error', 'Failed to update services. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleBackToHome = () => {
        setShowSuccessModal(false);
        router.push('/barber/services');
    };

    const selectedServices = availableServices.filter(s => s.selected);

    if (servicesLoading || loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary || '#235AFF'} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <Text style={styles.title}>Manage Services Info</Text>

                {/* Available Services List */}
                <View style={styles.servicesContainer}>
                    {availableServices.map((service) => (
                        <TouchableOpacity
                            key={service.id}
                            style={styles.serviceItem}
                            onPress={() => toggleService(service.id)}
                        >
                            <Text style={styles.serviceItemText}>
                                {service.name} ({service.duration})
                            </Text>
                            <View style={[
                                styles.checkbox,
                                service.selected && styles.checkboxSelected
                            ]}>
                                {service.selected && (
                                    <View style={styles.checkboxCircle} />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Selected Services Section */}
                {selectedServices.length > 0 && (
                    <View style={styles.selectedSection}>
                        <Text style={styles.selectedTitle}>Your Selected Services</Text>
                        <View style={styles.selectedServicesContainer}>
                            {selectedServices.map((service) => (
                                <View key={service.id} style={styles.selectedServicePill}>
                                    <Text style={styles.selectedServicePillText}>{service.name}</Text>
                                    <TouchableOpacity
                                        onPress={() => removeSelectedService(service.id)}
                                    >
                                        <View style={styles.pillCloseIcon}>
                                            <Ionicons name="close" size={12} color={colors.black} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Continue Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={handleContinue}
                >
                    <Text style={styles.continueButtonText}>Continue</Text>
                </TouchableOpacity>
            </View>

            {/* Success Modal */}
            {showSuccessModal && (
                <View style={styles.successModalOverlay}>
                    <BlurView intensity={100} tint="dark" style={styles.blurBackground}>
                        <View style={styles.blurTouchable} />
                    </BlurView>
                    <View style={styles.successModalContent}>
                        <View style={styles.checkmarkCircle}>
                            <Ionicons name="checkmark" size={30} color={colors.white} />
                        </View>
                        <Text style={styles.successTitle}>Services Updated Successfully</Text>
                        <Text style={styles.successMessage}>
                            Your professional services have been updated and are now visible to customers.
                        </Text>
                        <TouchableOpacity
                            style={styles.backToHomeButton}
                            onPress={handleBackToHome}
                        >
                            <Text style={styles.backToHomeButtonText}>Back to Home</Text>
                        </TouchableOpacity>
                    </View>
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
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    backText: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 20,
        fontFamily: 'Inter_700Bold',
    },
    servicesContainer: {
        marginBottom: 30,
    },
    serviceItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
    },
    serviceItemText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: '#D1D1D1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: {
        borderColor: '#235AFF',
    },
    checkboxCircle: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#235AFF',
    },
    selectedSection: {
        marginTop: 20,
    },
    selectedTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    selectedServicesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    selectedServicePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#235AFF',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        gap: 8,
    },
    selectedServicePillText: {
        fontSize: 14,
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    pillCloseIcon: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingVertical: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    continueButton: {
        backgroundColor: '#235AFF',
        borderRadius: 10,
        paddingVertical: 18,
        alignItems: 'center',
    },
    continueButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
    successModalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    blurBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    blurTouchable: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    successModalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        paddingHorizontal: 30,
        paddingVertical: 40,
        marginHorizontal: 30,
        width: '85%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    checkmarkCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 12,
        textAlign: 'center',
        fontFamily: 'Inter_700Bold',
    },
    successMessage: {
        fontSize: 14,
        color: '#8F8F8F',
        textAlign: 'center',
        marginBottom: 30,
        fontFamily: 'Inter_400Regular',
        lineHeight: 22,
    },
    backToHomeButton: {
        backgroundColor: colors.white,
        borderRadius: 12,
        paddingVertical: 18,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#235AFF',
    },
    backToHomeButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Inter_700Bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default ManageServices;


