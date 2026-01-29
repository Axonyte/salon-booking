import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useAppBooking } from '../../src/context/BookingContext';
import { useCustomerServices } from '../../src/hooks/customer/useCustomerServices';
import { useCustomerBarberGallery } from '../../src/hooks/customer/useCustomerBarberGallery';

const BarberDetails = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { bookingData, setServices } = useAppBooking();
    const insets = useSafeAreaInsets();

    // Parse barber data if passed
    const barber = params.barber ? JSON.parse(params.barber) : null;

    // Fetch real services from the branch and gallery for the barber
    const { data: branchServices, isLoading: isServicesLoading } = useCustomerServices(bookingData.branchId);
    const { data: barberGallery, isLoading: isGalleryLoading } = useCustomerBarberGallery(barber?.id);

    const [activeTab, setActiveTab] = useState('Services');
    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedServices, setSelectedServices] = useState([]);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [showThankYouModal, setShowThankYouModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedbackText, setFeedbackText] = useState('');

    // Get unique categories from services
    const categories = ['All', ...new Set((branchServices || []).map(s => s.category).filter(Boolean))];

    // Only show barber's specific services (no fallback to branch services)
    const services = barber?.services?.length > 0
        ? branchServices?.filter(s => barber.services.includes(s.id)) || []
        : [];

    // Use barber gallery from API
    const galleryImages = (barberGallery || []).map(item => item.src || item.url || item);

    const toggleService = (id) => {
        if (selectedServices.includes(id)) {
            setSelectedServices(selectedServices.filter(s => s !== id));
        } else {
            setSelectedServices([...selectedServices, id]);
        }
    };

    const handleSubmitFeedback = () => {
        setShowFeedbackModal(false);
        setShowThankYouModal(true);
    };

    const handleBackToHome = () => {
        setShowThankYouModal(false);
        router.replace('/(user)/home');
    };

    const getTotalDuration = () => {
        const selected = services.filter(s => selectedServices.includes(s.id));
        return selected.reduce((total, curr) => total + (curr.duration || 0), 0);
    };

    // Show loading state
    if (isServicesLoading || isGalleryLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#235AFF" />
            </View>
        );
    }

    // Handle missing barber data
    if (!barber) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: colors.secondary }}>No barber data available</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
                    <Text style={{ color: '#235AFF' }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Get barber image with fallback
    const barberImage = barber.avatar || barber.image || 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop';

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Blue Background Header (The 'radiused background') */}
                <View style={styles.blueHeader} />

                {/* Back Button Container */}
                <SafeAreaView style={styles.headerContainer} edges={['top']}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={20} color={colors.white} />
                        <Text style={styles.backText}>Back</Text>
                    </TouchableOpacity>
                </SafeAreaView>
                {/* Profile Card Section (Overlapping) */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: barberImage }} style={styles.avatar} />
                    </View>

                    <Text style={styles.nameText}>{barber.name}</Text>
                    {(barber.specialization || barber.role) && (
                        <Text style={styles.roleText}>{barber.specialization || barber.role}</Text>
                    )}

                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <View style={styles.statValueRow}>
                                <Ionicons name="briefcase-outline" size={20} color={colors.black} />
                                <Text style={styles.statValue}>
                                    {barber.experience || barber.yearsOfExperience
                                        ? `${barber.experience || barber.yearsOfExperience}${typeof barber.yearsOfExperience === 'number' ? ' Years' : ''}`
                                        : 'N/A'}
                                </Text>
                            </View>
                            <Text style={styles.statLabel}>Experience</Text>
                        </View>
                        <View style={styles.statBox}>
                            <View style={styles.statValueRow}>
                                <Ionicons name="star" size={20} color="#FFD700" />
                                <Text style={styles.statValue}>{barber.rating || barber.averageRating || 'N/A'}</Text>
                            </View>
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                    </View>

                    {(barber.bio || barber.description) && (
                        <>
                            <Text style={styles.bioTitle}>Bio</Text>
                            <Text style={styles.bioText}>
                                {barber.bio || barber.description}
                            </Text>
                        </>
                    )}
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

                {activeTab === 'Services' && (
                    <>
                        {categories.length > 1 && (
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
                        )}

                        {/* Service List */}
                        <View style={styles.serviceList}>
                            {services.length > 0 ? (
                                services
                                    .filter(s => activeCategory === 'All' || s.category === activeCategory || !s.category)
                                    .map((service, index) => {
                                        const isSelected = selectedServices.includes(service.id);
                                        const price = typeof service.price === 'number' ? service.price : parseFloat(service.price) || 0;
                                        const duration = service.duration || 0;
                                        return (
                                            <TouchableOpacity
                                                key={service.id || index}
                                                style={[styles.serviceCard, isSelected && styles.selectedServiceCard]}
                                                onPress={() => toggleService(service.id)}
                                            >
                                                <View style={styles.serviceInfo}>
                                                    <Text style={styles.serviceName}>{service.name}</Text>
                                                    <View style={styles.serviceMeta}>
                                                        <Text style={styles.servicePrice}>${price.toFixed(2)}</Text>
                                                        <View style={styles.durationWrapper}>
                                                            <Ionicons name="time-outline" size={14} color={colors.secondary} />
                                                            <Text style={styles.serviceDuration}>{duration} Mins</Text>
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
                                    })
                            ) : (
                                <Text style={styles.emptyText}>No services available</Text>
                            )}
                        </View>
                    </>
                )}

                {activeTab === 'Gallery' && (
                    <View style={styles.galleryContainer}>
                        <Text style={styles.galleryTitle}>Gallery</Text>
                        {galleryImages.length > 0 ? (
                            <View style={styles.galleryGrid}>
                                {galleryImages.map((img, index) => (
                                    <Image
                                        key={index}
                                        source={{ uri: typeof img === 'string' ? img : img.src || img.url }}
                                        style={styles.galleryImage}
                                    />
                                ))}
                            </View>
                        ) : (
                            <Text style={styles.emptyText}>No gallery images available</Text>
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Footer Buttons */}
            {activeTab === 'Services' && selectedServices.length > 0 && (
                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={() => {
                            const selected = services.filter(s => selectedServices.includes(s.id));
                            setServices(selected);
                            router.push({
                                pathname: '/booking',
                                params: { serviceCount: selectedServices.length }
                            });
                        }}
                    >
                        <Text style={styles.continueButtonText}>
                            Continue ({selectedServices.length}) {getTotalDuration()} Min
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {activeTab === 'Gallery' && (
                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                    <TouchableOpacity
                        style={styles.feedbackButtonFixed}
                        onPress={() => setShowFeedbackModal(true)}
                    >
                        <Text style={styles.feedbackButtonText}>Leave Feedback</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Feedback Modal */}
            <Modal
                visible={showFeedbackModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowFeedbackModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowFeedbackModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.feedbackModal}>
                                <View style={styles.modalHandle} />
                                <TouchableOpacity
                                    style={styles.closeModalButton}
                                    onPress={() => setShowFeedbackModal(false)}
                                >
                                    <Ionicons name="close" size={24} color="#8F8F8F" />
                                </TouchableOpacity>

                                <View style={styles.starsContainer}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                            <Ionicons
                                                name={star <= rating ? "star" : "star-outline"}
                                                size={50}
                                                color="#FFD700"
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <Text style={styles.ratingLabel}>
                                    {rating === 5 ? 'Excellent' : rating === 4 ? 'Great' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : rating === 1 ? 'Poor' : 'Rate Us'}
                                </Text>
                                <Text style={styles.ratingSubtext}>You rated {barber.name}'s {rating} star</Text>

                                <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="Tell us about your experience..."
                                    multiline
                                    numberOfLines={6}
                                    value={feedbackText}
                                    onChangeText={setFeedbackText}
                                    textAlignVertical="top"
                                />

                                <TouchableOpacity
                                    style={styles.updateButton}
                                    onPress={handleSubmitFeedback}
                                >
                                    <Text style={styles.updateButtonText}>Update</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Thank You Modal */}
            <Modal
                visible={showThankYouModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowThankYouModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowThankYouModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.thankYouModal}>
                                <View style={styles.checkmarkCircle}>
                                    <Ionicons name="checkmark" size={50} color={colors.white} />
                                </View>
                                <Text style={styles.thankYouTitle}>Thank you</Text>
                                <Text style={styles.thankYouText}>Thank you for your valuable feedback</Text>
                                <TouchableOpacity
                                    style={styles.backToHomeButton}
                                    onPress={handleBackToHome}
                                >
                                    <Text style={styles.backToHomeButtonText}>Back to Home</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    headerContainer: {
        zIndex: 1000,
        paddingHorizontal: 20,
        paddingTop: 10,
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
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#235AFF',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        // shadowColor: "#000",
        // shadowOffset: { width: 0, height: 2 },
        // shadowOpacity: 0.2,
        // shadowRadius: 5,
        // elevation: 5,
        // borderWidth: 1,
        // borderColor: 'rgba(255,255,255,0.2)', // Subtle border to help it show on the blue header
    },
    backText: {
        color: colors.white,
        fontSize: 16,
        marginLeft: 5,
        fontFamily: 'Inter_600SemiBold',
    },
    scrollContent: {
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
        marginBottom: 5,
        marginTop: 30,
        fontFamily: 'Inter_700Bold',
    },
    roleText: {
        fontSize: 16,
        color: colors.secondary,
        marginBottom: 20,
        fontFamily: 'Inter_500Medium',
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
    selectedServiceCard: {
        borderColor: '#235AFF',
        backgroundColor: '#F7F9FF',
    },
    emptyText: {
        textAlign: 'center',
        color: colors.secondary,
        fontSize: 14,
        marginTop: 20,
        marginBottom: 20,
        fontFamily: 'Inter_400Regular',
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
        padding: 20,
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
    feedbackButtonFixed: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    feedbackButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    feedbackModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 25,
        paddingBottom: 30,
        marginHorizontal: 20,
        width: '90%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    modalHandle: {
        width: 50,
        height: 5,
        backgroundColor: '#E0E0E0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },
    closeModalButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        zIndex: 1,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginVertical: 25,
    },
    ratingLabel: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 8,
    },
    ratingSubtext: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 20,
    },
    feedbackInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 15,
        padding: 15,
        fontSize: 14,
        fontFamily: 'Inter_400Regular',
        color: colors.black,
        minHeight: 120,
        marginBottom: 20,
    },
    updateButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    updateButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    thankYouModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        marginHorizontal: 30,
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 'auto',
        marginTop: 'auto',
    },
    checkmarkCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    thankYouTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 12,
    },
    thankYouText: {
        fontSize: 14,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        marginBottom: 30,
    },
    backToHomeButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 18,
        paddingHorizontal: 50,
        borderRadius: 15,
        width: '100%',
        alignItems: 'center',
    },
    backToHomeButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default BarberDetails;


