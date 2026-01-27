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
import BarberBottomNav from '../../src/components/barber/BottomNav';
import ServiceCard from '../../src/components/barber/ServiceCard';
import { colors } from '../../src/constants/colors';

const BarberServices = () => {
    const router = useRouter();

    // Mock data - in real app, this would come from backend
    const [services, setServices] = useState([
        { id: 1, name: 'Hair Styling', duration: '30 Min' },
        { id: 2, name: 'Hair Wash', duration: '10 Min' },
        { id: 3, name: 'Medium Beard Styles', duration: '40 Min' },
        { id: 4, name: 'Mustache Styling', duration: '30 Min' },
    ]);

    const handleRemoveService = (serviceId) => {
        setServices(services.filter(service => service.id !== serviceId));
    };

    const handleManageServices = () => {
        router.push('/barber/manage-services');
    };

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
                {services.map((service) => (
                    <ServiceCard
                        key={service.id}
                        service={service}
                        onRemove={handleRemoveService}
                    />
                ))}
            </ScrollView>


            <BarberBottomNav activeRoute="/barber/services" />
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
});

export default BarberServices;


