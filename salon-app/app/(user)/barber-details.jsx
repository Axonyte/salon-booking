import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const BarberDetails = () => {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Parse barber data if passed, otherwise use dummy
    const barber = params.barber ? JSON.parse(params.barber) : {
        name: 'John Smith',
        role: 'Hair Specialist',
        image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop',
        rating: 4.5,
        experience: '+8 Years'
    };

    const [activeTab, setActiveTab] = useState('Services');
    const [activeCategory, setActiveCategory] = useState('Hair Cut');
    const [selectedServices, setSelectedServices] = useState([]);

    const categories = ['Hair Cut', 'Hair Styling', 'Hair Treatments', 'Combo'];

    const services = [
        { id: 1, name: 'Hair Cut', price: 10.00, duration: 30, category: 'Hair Cut' },
        { id: 2, name: 'Hair Wash', price: 5.00, duration: 30, category: 'Hair Cut' },
        { id: 3, name: 'Hair Cut', price: 10.00, duration: 30, category: 'Hair Styling' },
        { id: 4, name: 'Hair Wash', price: 5.00, duration: 30, category: 'Hair Styling' },
        { id: 5, name: 'Hair Trimming', price: 8.00, duration: 20, category: 'Hair Cut' },
    ];

    const galleryImages = [
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2670&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2674&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1621605815841-aa88014fe964?q=80&w=2670&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1622286332618-f280dcb4567c?q=80&w=2670&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1605497788044-5a32c7078486?q=80&w=2574&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1599351431247-f579338421f0?q=80&w=2544&auto=format&fit=crop',
    ];

    const toggleService = (id) => {
        if (selectedServices.includes(id)) {
            setSelectedServices(selectedServices.filter(s => s !== id));
        } else {
            setSelectedServices([...selectedServices, id]);
        }
    };

    const getTotalDuration = () => {
        const selected = services.filter(s => selectedServices.includes(s.id));
        return selected.reduce((total, curr) => total + curr.duration, 0);
    };

    return (
        <View style={styles.container}>
            {/* Blue Background Header */}
            <View style={styles.blueHeader}>
                <SafeAreaView edges={['top', 'left', 'right']}>
                    <View style={styles.navRow}>
                        <TouchableOpacity onPress={() => router.canGoBack() && router.back()} style={styles.backButton}>
                            <Ionicons name="chevron-back" size={24} color={colors.white} />
                            <Text style={styles.backText}>Back</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Card Section (Overlapping) */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: barber.image }} style={styles.avatar} />
                    </View>

                    <Text style={styles.nameText}>{barber.name}</Text>

                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <View style={styles.statValueRow}>
                                <Ionicons name="briefcase-outline" size={20} color={colors.black} />
                                <Text style={styles.statValue}>{barber.experience || '+8 Yare'}</Text>
                            </View>
                            <Text style={styles.statLabel}>Experience</Text>
                        </View>
                        <View style={styles.statBox}>
                            <View style={styles.statValueRow}>
                                <Ionicons name="thumbs-up-outline" size={20} color={colors.black} />
                                <Text style={styles.statValue}>({barber.rating || '4.5'})</Text>
                            </View>
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                    </View>

                    <Text style={styles.bioTitle}>Bio</Text>
                    <Text style={styles.bioText}>
                        Lorem ipsum dolor sit amet consectetur. Et ut ege stas volutpat
                    </Text>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    {['Services', 'Gallery'].map(tab => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Categories */}
                {activeTab === 'Services' && (
                    <>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
                            {categories.map((cat, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => setActiveCategory(cat)}
                                    style={styles.categoryItem}
                                >
                                    <Text style={[
                                        styles.categoryText,
                                        activeCategory === cat && styles.activeCategoryText
                                    ]}>
                                        {cat}
                                    </Text>
                                    {activeCategory === cat && <View style={styles.activeCategoryIndicator} />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Service List */}
                        <View style={styles.serviceList}>
                            {services.map((service, index) => {
                                const isSelected = selectedServices.includes(service.id);
                                return (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.serviceCard}
                                        onPress={() => toggleService(service.id)}
                                    >
                                        <View style={styles.serviceInfo}>
                                            <Text style={styles.serviceName}>{service.name}</Text>
                                            <View style={styles.serviceMeta}>
                                                <Text style={styles.servicePrice}>${service.price.toFixed(2)}</Text>
                                                <View style={styles.durationWrapper}>
                                                    <Ionicons name="time-outline" size={14} color={colors.secondary} />
                                                    <Text style={styles.serviceDuration}>{service.duration} Mins</Text>
                                                </View>
                                            </View>
                                        </View>
                                        <View style={styles.selectionIcon}>
                                            {isSelected ? (
                                                <Ionicons name="checkmark-circle" size={24} color="#235AFF" />
                                            ) : (
                                                <Ionicons name="add-circle-outline" size={24} color={colors.secondary} />
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </>
                )}

                {activeTab === 'Gallery' && (
                    <View style={styles.galleryContainer}>
                        <Text style={styles.galleryTitle}>Gallery</Text>
                        <View style={styles.galleryGrid}>
                            {galleryImages.map((img, index) => (
                                <Image
                                    key={index}
                                    source={{ uri: img }}
                                    style={styles.galleryImage}
                                />
                            ))}
                        </View>
                        <TouchableOpacity style={styles.feedbackButton}>
                            <Text style={styles.feedbackButtonText}>Leave Feedback</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>

            {/* Footer Button */}
            {selectedServices.length > 0 && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={() => router.push({
                            pathname: '/booking',
                            params: { serviceCount: selectedServices.length }
                        })}
                    >
                        <Text style={styles.continueButtonText}>
                            Continue ({selectedServices.length}) {getTotalDuration()} Min
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    blueHeader: {
        backgroundColor: '#235AFF',
        height: 160,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        borderBottomLeftRadius: 45,
        borderBottomRightRadius: 45,
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 10,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backText: {
        color: colors.white,
        fontSize: 18,
        marginLeft: 10,
        fontFamily: 'Inter_500Medium',
    },
    scrollContent: {
        paddingTop: 100, // To allow header to show
        paddingBottom: 100,
    },
    profileCard: {
        backgroundColor: colors.white,
        marginHorizontal: 20,
        borderRadius: 25,
        padding: 20,
        paddingTop: 45, // Extra padding for the avatar overlap
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 8,
        marginBottom: 25,
    },
    avatarContainer: {
        position: 'absolute',
        top: -50,
        backgroundColor: colors.white,
        padding: 4,
        borderRadius: 55,
        borderWidth: 2,
        borderColor: '#235AFF', // Adding a border to match the design's "ring" feel
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    nameText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 20,
        marginTop: 30,
        fontFamily: 'Inter_700Bold',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 25,
    },
    statBox: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        borderRadius: 15,
        paddingVertical: 15,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    statValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
        fontFamily: 'Inter_700Bold',
    },
    statLabel: {
        fontSize: 12,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
    },
    bioTitle: {
        alignSelf: 'flex-start',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
        fontFamily: 'Inter_600SemiBold',
        color: colors.black,
    },
    bioText: {
        fontSize: 14,
        color: '#8F8F8F',
        lineHeight: 22,
        textAlign: 'left',
        alignSelf: 'flex-start',
        fontFamily: 'Inter_400Regular',
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#EAEAEA',
        marginHorizontal: 20,
        borderRadius: 15,
        padding: 5,
        marginBottom: 25,
    },
    tabButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 12,
    },
    activeTabButton: {
        backgroundColor: '#235AFF',
    },
    tabText: {
        fontSize: 16,
        color: '#8F8F8F',
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    activeTabText: {
        color: colors.white,
    },
    categoriesScroll: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    categoryItem: {
        marginRight: 30,
        alignItems: 'center',
    },
    categoryText: {
        fontSize: 16,
        color: '#8F8F8F',
        fontWeight: '500',
        marginBottom: 8,
        fontFamily: 'Inter_500Medium',
    },
    activeCategoryText: {
        color: '#235AFF',
        fontWeight: 'bold',
        fontFamily: 'Inter_600SemiBold',
    },
    activeCategoryIndicator: {
        height: 3,
        width: '100%',
        backgroundColor: '#235AFF',
        borderRadius: 2,
    },
    serviceList: {
        paddingHorizontal: 20,
    },
    serviceCard: {
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 18,
        marginBottom: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#F0F0F0',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    serviceInfo: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 6,
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    serviceMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    servicePrice: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        marginRight: 15,
    },
    durationWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    serviceDuration: {
        fontSize: 14,
        color: '#8F8F8F',
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
    },
    selectionIcon: {
        marginLeft: 15,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        paddingBottom: 35,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: "#235AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    continueButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    galleryContainer: {
        paddingHorizontal: 20,
    },
    galleryTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 20,
    },
    galleryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    galleryImage: {
        width: '48%',
        height: 150,
        borderRadius: 15,
        marginBottom: 15,
        backgroundColor: colors.lightGray,
    },
    feedbackButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 30,
        shadowColor: "#235AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    feedbackButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberDetails;


