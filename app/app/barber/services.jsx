import { Ionicons } from '@expo/vector-icons';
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
                    <View key={service.id} style={styles.serviceCard}>
                        <View style={styles.serviceLeft}>
                            <Text style={styles.serviceName}>{service.name}</Text>
                            <View style={styles.durationBadge}>
                                <Text style={styles.durationText}>{service.duration}</Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => handleRemoveService(service.id)}
                        >
                            <Ionicons name="trash-outline" size={16} color={colors.white} />
                            <Text style={styles.removeButtonText}>Remove</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </ScrollView>

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/dashboard')}
                >
                    <Ionicons name="home-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Home</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/bookings')}
                >
                    <Ionicons name="calendar-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Bookings</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="heart" size={24} color="#235AFF" />
                    <Text style={[styles.navText, styles.navTextActive]}>Services</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/barber/profile')}
                >
                    <Ionicons name="person-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Profile</Text>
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
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    serviceCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
    },
    serviceLeft: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 8,
        fontFamily: 'Inter_600SemiBold',
    },
    durationBadge: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 4,
        paddingHorizontal: 12,
        alignSelf: 'flex-start',
    },
    durationText: {
        fontSize: 12,
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    removeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FF3B30',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 14,
        gap: 6,
    },
    removeButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.white,
        fontFamily: 'Inter_600SemiBold',
    },
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingBottom: 20,
        paddingTop: 10,
        paddingHorizontal: 20,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    navText: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    navTextActive: {
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default BarberServices;
