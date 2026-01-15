import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { colors } from '../src/constants/colors';

const Bookings = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [bookings, setBookings] = useState([
        {
            id: '1',
            date: 'Sep 10, 2024 - 9:30 AM',
            salonName: 'Hair Avenue',
            location: 'Lakewood, California',
            services: 'Hair Cut, Hair Wash',
            status: 'Upcoming',
            image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop'
        },
        {
            id: '2',
            date: 'Sep 28, 2024 - 9:30 AM',
            salonName: 'Hair Avenue',
            location: 'Lakewood, California',
            services: 'Hair Cut, Hair Wash',
            status: 'Upcoming',
            image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop'
        },
        {
            id: '3',
            date: 'Aug 14, 2024 - 9:00 AM',
            salonName: 'Mcolors Beauty Salon',
            location: 'Lakewood, California',
            services: 'Hair Cut, Hair Wash',
            status: 'Cancelled',
            image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2670&auto=format&fit=crop'
        },
        {
            id: '4',
            date: 'Sep 5, 2024 - 11:30 AM',
            salonName: 'CL Salon',
            location: 'Lakewood, California',
            services: 'Hair Cut, Hair Wash',
            status: 'Completed',
            image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop'
        },
        {
            id: '5',
            date: 'Aug 15, 2024 - 9:00 AM',
            salonName: 'Mcolors Beauty Salon',
            location: 'Lakewood, California',
            services: 'Hair Cut, Hair Wash',
            status: 'Completed',
            image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2670&auto=format&fit=crop'
        }
    ]);

    const handleCancelBooking = (bookingId) => {
        setBookings(prev => prev.map(b =>
            b.id === bookingId ? { ...b, status: 'Cancelled' } : b
        ));
    };

    const renderBookingCard = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.cardDate}>{item.date}</Text>
                {item.status === 'Cancelled' && (
                    <Text style={styles.cancelledLabel}>Cancelled</Text>
                )}
            </View>
            <View style={styles.cardContent}>
                <Image source={{ uri: item.image }} style={styles.salonImage} />
                <View style={styles.salonInfo}>
                    <Text style={styles.salonName}>{item.salonName}</Text>
                    <Text style={styles.salonLocation}>{item.location}</Text>
                    <Text style={styles.servicesText}>Services: {item.services}</Text>
                </View>
            </View>
            {item.status === 'Upcoming' && (
                <View style={styles.cardActions}>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => handleCancelBooking(item.id)}
                    >
                        <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.viewReceiptButton}
                        onPress={() => router.push('/booking-detail')}
                    >
                        <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
                    </TouchableOpacity>
                </View>
            )}
            {item.status === 'Completed' && (
                <View style={styles.cardActions}>
                    <TouchableOpacity
                        style={[styles.viewReceiptButton, { flex: 1 }]}
                        onPress={() => router.push({
                            pathname: '/booking-detail',
                            params: { status: 'Completed' }
                        })}
                    >
                        <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Bookings</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {['Upcoming', 'Completed', 'Cancelled'].map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                            {tab}
                        </Text>
                        {activeTab === tab && <View style={styles.activeIndicator} />}
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={bookings.filter(b => b.status === activeTab)}
                renderItem={renderBookingCard}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings</Text>
                    </View>
                }
            />

            <BottomTabs />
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
        gap: 15,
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
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        marginBottom: 20,
    },
    tab: {
        paddingVertical: 15,
        marginRight: 25,
        alignItems: 'center',
    },
    activeTab: {
        // borderBottomWidth: 2,
        // borderBottomColor: '#2C5FFF',
    },
    tabText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_500Medium',
    },
    activeTabText: {
        color: '#2C5FFF',
        fontFamily: 'Inter_600SemiBold',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        height: 2,
        width: '100%',
        backgroundColor: '#2C5FFF',
        borderRadius: 1,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 15,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardDate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    cancelledLabel: {
        fontSize: 12,
        color: '#FF6347',
        fontFamily: 'Inter_500Medium',
    },
    cardContent: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    salonImage: {
        width: 80,
        height: 80,
        borderRadius: 15,
    },
    salonInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    salonName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
        marginBottom: 4,
    },
    salonLocation: {
        fontSize: 12,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        marginBottom: 4,
    },
    servicesText: {
        fontSize: 12,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#2C5FFF',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    viewReceiptButton: {
        flex: 1,
        backgroundColor: '#2C5FFF',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    viewReceiptButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#A0A0A0',
        fontFamily: 'Inter_400Regular',
    }
});

export default Bookings;
