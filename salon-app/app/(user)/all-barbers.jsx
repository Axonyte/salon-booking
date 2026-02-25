import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import SignedImage from '../../src/components/common/SignedImage';

const AllBarbers = () => {
    const router = useRouter();
    const [selectedBarber, setSelectedBarber] = useState(null);

    // Dummy Barbers Data
    const barbers = [
        { name: 'John Doe', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' },
        { name: 'Anna Lee', role: 'Hair Dresser', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2592&auto=format&fit=crop' },
        { name: 'Ella Ford', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=2574&auto=format&fit=crop' },
        { name: 'Marsh Donnell', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop' },
        { name: 'John Doe', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' },
        { name: 'Anna Lee', role: 'Hair Dresser', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2592&auto=format&fit=crop' },
        { name: 'Ella Ford', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=2574&auto=format&fit=crop' },
        { name: 'Marsh Donnell', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop' },
    ];

    const handleSelectBarber = (index) => {
        setSelectedBarber(selectedBarber === index ? null : index);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Choose your Barbers</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* List */}
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
                {barbers.map((barber, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.barberCard, selectedBarber === index && styles.selectedBarberCard]}
                        onPress={() => handleSelectBarber(index)}
                    >
                        <SignedImage imageKey={barber.image} style={styles.barberImage} />
                        <View style={styles.barberInfo}>
                            <Text style={styles.barberName}>{barber.name}</Text>
                            <Text style={styles.barberRole}>{barber.role}</Text>
                        </View>
                        {selectedBarber === index && (
                            <Ionicons name="checkmark-circle" size={24} color="#235AFF" />
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Footer Button */}
            {selectedBarber !== null && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={() => {
                            const barber = barbers[selectedBarber];
                            router.push({
                                pathname: '/barber-details',
                                params: { barber: JSON.stringify(barber) }
                            });
                        }}
                    >
                        <Text style={styles.continueButtonText}>Select & Continue</Text>
                    </TouchableOpacity>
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
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        justifyContent: 'flex-start',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginLeft: 15,
    },
    listContainer: {
        paddingHorizontal: 20,
        paddingBottom: 100, // Space for fixed footer
    },
    barberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    selectedBarberCard: {
        borderColor: '#235AFF',
        backgroundColor: '#F7F9FF',
    },
    barberImage: {
        width: 50,
        height: 50,
        borderRadius: 12,
        marginRight: 15,
    },
    barberInfo: {
        flex: 1,
    },
    barberName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 4,
        fontFamily: 'Inter_600SemiBold',
    },
    barberRole: {
        fontSize: 13,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    continueButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default AllBarbers;


