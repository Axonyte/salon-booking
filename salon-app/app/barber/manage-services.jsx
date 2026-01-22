import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const ManageServices = () => {
    const router = useRouter();
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Available services with selection state
    const [availableServices, setAvailableServices] = useState([
        { id: 1, name: 'Hair Cut', duration: '30 Min', selected: false },
        { id: 2, name: 'Hair Color', duration: '30 Min', selected: false },
        { id: 3, name: 'Hair Extensions', duration: '30 Min', selected: false },
        { id: 4, name: 'Extensions', duration: '30 Min', selected: false },
        { id: 5, name: 'Pedicures', duration: '30 Min', selected: false },
    ]);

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

    const handleContinue = () => {
        // In real app, save services to backend
        console.log('Selected services:', availableServices.filter(s => s.selected));
        setShowSuccessModal(true);
    };

    const handleBackToHome = () => {
        setShowSuccessModal(false);
        router.push('/barber/services');
    };

    const selectedServices = availableServices.filter(s => s.selected);

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.canGoBack() && router.back()}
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
                                    <Ionicons name="checkmark" size={16} color="#235AFF" />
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
                                    <Text style={styles.selectedServiceText}>{service.name}</Text>
                                    <TouchableOpacity
                                        onPress={() => removeSelectedService(service.id)}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                    >
                                        <Ionicons name="close" size={18} color={colors.white} />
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
                    <BlurView intensity={50} style={styles.blurBackground}>
                        <View style={styles.blurTouchable} />
                    </BlurView>
                    <View style={styles.successModalContent}>
                        <View style={styles.checkmarkCircle}>
                            <Ionicons name="checkmark" size={40} color={colors.white} />
                        </View>
                        <Text style={styles.successTitle}>Successfully Manage Your Service</Text>
                        <Text style={styles.successMessage}>
                            Thank you for your payment. We look forward to seeing you soon.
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
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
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
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: {
        borderColor: '#235AFF',
        backgroundColor: colors.white,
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
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 15,
        gap: 8,
    },
    selectedServiceText: {
        fontSize: 14,
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    continueButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    continueButtonText: {
        fontSize: 16,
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
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    successModalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 30,
        marginHorizontal: 40,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    checkmarkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 10,
        textAlign: 'center',
        fontFamily: 'Inter_700Bold',
    },
    successMessage: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginBottom: 25,
        fontFamily: 'Inter_400Regular',
        lineHeight: 20,
    },
    backToHomeButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 40,
        width: '100%',
        alignItems: 'center',
    },
    backToHomeButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default ManageServices;


