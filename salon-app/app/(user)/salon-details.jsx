import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BarberCard from '../../src/components/user/BarberCard';
import ReviewCard from '../../src/components/user/ReviewCard';
import ServiceCard from '../../src/components/user/ServiceCard';
import { colors } from '../../src/constants/colors';
import { useAppBooking } from '../../src/context/BookingContext';
import { salons } from '../../src/data/salons';

const { width } = Dimensions.get('window');

const SalonDetails = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { bookingData, setBarber } = useAppBooking();
    const insets = useSafeAreaInsets();
    const sliderRef = useRef(null);
    const [sliderIndex, setSliderIndex] = useState(0);

    // Find salon by ID from shared data to ensure correct image imports
    const salonData = salons.find(s => s.id == params.id) || {};

    // Merge potential extra params but prioritize found data
    const salon = {
        ...salonData,
        ...params,
        name: salonData.name || params.name || 'Salon Name',
        image: salonData.image || params.image,
        img: salonData.img || params.img,
        description: salonData.description || params.description || "No description available.",
    };

    // Build a clean, deduplicated images array
    const rawImagesList = [
        salon.image,
        salon.img,
        'https://images.unsplash.com/photo-1560066984-138dadb4c035',
        'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f',
        'https://images.unsplash.com/photo-1599351431247-f10b21ce5037',
        'https://images.unsplash.com/photo-1503951914875-4d21de80967a',
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70',
        'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9',
        'https://images.unsplash.com/photo-1634449507606-57c9765b1bc5',
        'https://images.unsplash.com/photo-1621605815971-fbc98d665033',
    ];

    const images = [];
    const seenIds = new Set();

    rawImagesList.forEach(item => {
        if (!item) return;

        let source;
        let id;

        if (typeof item === 'number') {
            source = item;
            id = `local-${item}`;
        } else {
            const uriInput = typeof item === 'string' ? item : item?.uri;

            // Strictly validate that it's a valid web link and prioritize Unsplash
            if (typeof uriInput === 'string' && uriInput.startsWith('http') && !uriInput.includes('[object')) {
                // Better ID extraction from Unsplash format
                const match = uriInput.match(/photo-([^?&/]+)/);
                id = match ? match[1] : uriInput;

                // Construct clean URI with standard optimization
                const baseUrl = uriInput.split('?')[0];
                source = { uri: `${baseUrl}?q=80&w=800&auto=format&fit=crop` };
            }
        }

        if (source && id && !seenIds.has(id)) {
            images.push(source);
            seenIds.add(id);
        }
    });

    const [activeTab, setActiveTab] = useState('Photos');
    const [activeServiceCategory, setActiveServiceCategory] = useState('Hair Cut');
    const [selectedBarber, setSelectedBarber] = useState(null);

    const handleScrollSlider = (direction) => {
        let newIndex = sliderIndex;
        if (direction === 'next') {
            newIndex = sliderIndex + 1;
        } else {
            newIndex = sliderIndex - 1;
        }

        if (newIndex >= 0 && newIndex < images.length) {
            sliderRef.current?.scrollToIndex({ index: newIndex, animated: true });
            setSliderIndex(newIndex);
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Photos':
                return (
                    <View style={styles.photosTabContainer}>
                        <Text style={styles.sectionTitle}>Photos</Text>
                        <View style={styles.gridContainer}>
                            {images.map((img, index) => (
                                <View key={`photo-${index}`} style={styles.gridItem}>
                                    <Image
                                        source={img}
                                        style={styles.gridImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            ))}
                        </View>
                    </View>
                );
            case 'Services':
                return (
                    <View style={styles.servicesContainer}>
                        <Text style={styles.sectionTitle}>Services</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                            {['Hair Cut', 'Hair Styling', 'Hair Treatments', 'Combo'].map((cat, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[styles.categoryItem, activeServiceCategory === cat && styles.activeCategoryItem]}
                                    onPress={() => setActiveServiceCategory(cat)}
                                >
                                    <Text style={[styles.categoryText, activeServiceCategory === cat && styles.activeCategoryText]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Dummy Service List */}
                        {[1, 2, 3, 4, 5].map((item, index) => (
                            <ServiceCard
                                key={index}
                                service={{
                                    name: index % 2 === 0 ? 'Hair Cut' : 'Hair Wash',
                                    price: index % 2 === 0 ? '$10.00' : '$5.00',
                                    duration: '30 Mins'
                                }}
                            />
                        ))}
                    </View>
                );
            case 'Barbers':
                const barbers = [
                    { name: 'John Doe', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' },
                    { name: 'Anna Lee', role: 'Hair Dresser', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2592&auto=format&fit=crop' },
                    { name: 'Ella Ford', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=2574&auto=format&fit=crop' },
                    { name: 'Marsh Donnell', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop' },
                ];
                return (
                    <View style={styles.barbersContainer}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Barbers</Text>
                            <TouchableOpacity onPress={() => router.push('/all-barbers')}>
                                <Text style={styles.viewAllText}>View All</Text>
                            </TouchableOpacity>
                        </View>
                        {barbers.map((barber, index) => (
                            <BarberCard
                                key={index}
                                barber={barber}
                                isSelected={selectedBarber === index}
                                onPress={() => setSelectedBarber(selectedBarber === index ? null : index)}
                            />
                        ))}
                    </View>
                );
            case 'Reviews':
                return (
                    <View style={styles.tabContentContainer}>
                        <Text style={styles.sectionTitle}>Reviews</Text>
                        <View style={styles.bioHeader}>
                            <Text style={styles.salonName}>{salon.name}</Text>
                            <View style={styles.infoRow}>
                                <Ionicons name="location-outline" size={18} color={colors.secondary} />
                                <Text style={styles.salonAddress}>{salon.address}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="time-outline" size={18} color={colors.secondary} />
                                <Text style={styles.openTime}>9AM-10PM, Mon -Sun</Text>
                            </View>
                            <View style={styles.ratingRow}>
                                <Ionicons name="star" size={18} color="#FFD700" />
                                <Text style={styles.ratingText}>{salon.rating} ({salon.reviews})</Text>
                            </View>
                        </View>

                        <Text style={styles.description}>{salon.description}</Text>

                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Review</Text>
                        </View>

                        {/* Dummy Reviews */}
                        {[1, 2].map((item) => (
                            <ReviewCard key={item} review={{ id: item }} />
                        ))}

                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Go for Booking</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Image Slider */}
                <View style={styles.sliderContainer}>
                    <FlatList
                        ref={sliderRef}
                        data={images}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(_, index) => index.toString()}
                        getItemLayout={(data, index) => ({
                            length: width,
                            offset: width * index,
                            index,
                        })}
                        onMomentumScrollEnd={(ev) => {
                            const newIndex = Math.round(ev.nativeEvent.contentOffset.x / width);
                            setSliderIndex(newIndex);
                        }}
                        renderItem={({ item }) => (
                            <View style={{ width: width, justifyContent: 'center', alignItems: 'center' }}>
                                <Image source={item} style={styles.sliderImage} resizeMode="cover" />
                            </View>
                        )}
                    />

                    {/* Slider Arrows */}
                    {sliderIndex > 0 && (
                        <TouchableOpacity
                            style={[styles.arrowButton, styles.leftArrow]}
                            onPress={() => handleScrollSlider('prev')}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="arrow-back" size={20} color={colors.white} />
                        </TouchableOpacity>
                    )}
                    {sliderIndex < images.length - 1 && (
                        <TouchableOpacity
                            style={[styles.arrowButton, styles.rightArrow]}
                            onPress={() => handleScrollSlider('next')}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="arrow-forward" size={20} color={colors.white} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Tabs */}
                <View style={styles.tabsWrapper}>
                    <View style={styles.tabsContainer}>
                        {['Photos', 'Services', 'Barbers', 'Reviews'].map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Tab Content */}
                {renderTabContent()}
            </ScrollView>


            {/* Footer Button - Fixed at bottom */}
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={() => {
                        if (selectedBarber === null) {
                            setActiveTab('Barbers');
                            return;
                        }

                        if (!bookingData.branchId) {
                            Alert.alert("Branch Required", "Please select a branch before proceeding.");
                            return;
                        }

                        const barbers = [
                            { id: 1, name: 'John Doe', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' },
                            { id: 2, name: 'Anna Lee', role: 'Hair Dresser', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2592&auto=format&fit=crop' },
                            { id: 3, name: 'Ella Ford', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=2574&auto=format&fit=crop' },
                            { id: 4, name: 'Marsh Donnell', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop' },
                        ];
                        const barber = barbers[selectedBarber];
                        setBarber(barber.id, barber.name);

                        router.push({
                            pathname: '/barber-details',
                            params: { barber: JSON.stringify(barber) }
                        });
                    }}
                >
                    <Text style={styles.continueButtonText}>
                        {selectedBarber === null ? 'Select your barber' : 'Continue'}
                    </Text>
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
    tabContentContainer: {
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
        alignItems: 'center',
        marginBottom: 25
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0B0C15',
        fontFamily: 'Inter_700Bold',
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sliderContainer: {
        height: 350,
        marginBottom: 30,
        position: 'relative',
    },
    sliderImage: {
        width: width - 40,
        height: 350,
        borderRadius: 20,
        backgroundColor: '#F5F5F5',
    },
    arrowButton: {
        position: 'absolute',
        top: '45%',
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    leftArrow: {
        left: 30,
    },
    rightArrow: {
        right: 30,
    },
    tabsWrapper: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#F0F0F0',
        borderRadius: 12,
    },
    tabItem: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    activeTabItem: {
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
        fontFamily: 'Inter_600SemiBold',
    },
    photosTabContainer: {
        paddingHorizontal: 20,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingBottom: 40,
    },
    tabContentContainer: {
        paddingHorizontal: 20,
        width: '100%',
    },
    bioContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    bioHeader: {
        marginBottom: 15,
    },
    salonName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_700Bold',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    salonAddress: {
        fontSize: 14,
        color: colors.secondary,
        marginLeft: 8,
        fontFamily: 'Inter_400Regular',
    },
    openTime: {
        fontSize: 14,
        color: colors.secondary,
        marginLeft: 8,
        fontFamily: 'Inter_400Regular',
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.secondary,
        marginLeft: 5,
        fontFamily: 'Inter_500Medium',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        marginTop: 10,
        fontFamily: 'Inter_700Bold',
    },
    description: {
        fontSize: 14,
        color: colors.secondary,
        lineHeight: 22,
        marginBottom: 10,
        fontFamily: 'Inter_400Regular',
    },
    reviewCard: {
        backgroundColor: '#F9F9F9',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        alignItems: 'center',
    },
    reviewerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 10,
    },
    reviewerName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    reviewDate: {
        fontSize: 12,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    starsRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    reviewText: {
        fontSize: 13,
        color: colors.secondary,
        lineHeight: 20,
        fontFamily: 'Inter_400Regular',
    },
    gridItem: {
        width: (width - 50) / 2,
        height: 180,
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 15,
        backgroundColor: '#F5F5F5',
    },
    gridImage: {
        width: '100%',
        height: '100%',
    },
    placeholderContainer: {
        padding: 20,
        alignItems: 'center',
    },
    toast: {
        position: 'absolute',
        bottom: 50,
        left: 20,
        right: 20,
        backgroundColor: 'rgba(0,0,0,0.8)',
        padding: 15,
        borderRadius: 30,
        alignItems: 'center',
    },
    toastText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '500',
    },
    servicesContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    categoryScroll: {
        marginBottom: 20,
    },
    categoryItem: {
        marginRight: 20,
        paddingBottom: 5,
    },
    activeCategoryItem: {
        borderBottomWidth: 2,
        borderBottomColor: '#235AFF',
    },
    categoryText: {
        fontSize: 16,
        color: colors.secondary,
        fontWeight: '500',
        fontFamily: 'Inter_500Medium',
    },
    activeCategoryText: {
        color: '#235AFF',
        fontWeight: 'bold',
        fontFamily: 'Inter_600SemiBold',
    },
    serviceCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        marginBottom: 15,
        padding: 15,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        marginBottom: 5,
        fontFamily: 'Inter_600SemiBold',
    },
    serviceDetailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    servicePrice: {
        fontSize: 14,
        color: colors.secondary,
        marginRight: 15,
        fontFamily: 'Inter_400Regular',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    serviceDuration: {
        fontSize: 14,
        color: colors.secondary,
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
    },
    barbersContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        marginTop: 10,
    },
    viewAllText: {
        fontSize: 14,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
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

export default SalonDetails;


