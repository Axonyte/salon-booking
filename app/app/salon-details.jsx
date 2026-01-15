import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../src/constants/colors';
import { salons } from '../src/data/salons';

const { width } = Dimensions.get('window');

const SalonDetails = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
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

    // Images array for slider
    const images = [
        salon.image ? (typeof salon.image === 'string' ? { uri: salon.image } : salon.image) : null,
        salon.img ? (typeof salon.img === 'string' ? { uri: salon.img } : salon.img) : null,
        { uri: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=2000&auto=format&fit=crop' },
        { uri: 'https://images.unsplash.com/photo-1634449507606-57c9765b1bc5?q=80&w=2000&auto=format&fit=crop' },
    ].filter(Boolean);

    const [activeTab, setActiveTab] = useState('Bio');
    const [activeServiceCategory, setActiveServiceCategory] = useState('Hair Cut');
    const [selectedBarber, setSelectedBarber] = useState(null);
    const [showToast, setShowToast] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [fadeAnim] = useState(new Animated.Value(0));

    const handleFavorite = () => {
        const newStatus = !isFavorite;
        setIsFavorite(newStatus);

        if (newStatus) {
            setShowToast(true);
            Animated.sequence([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.delay(2000),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start(() => setShowToast(false));
        }
    };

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
            case 'Bio':
                return (
                    <View style={styles.bioContainer}>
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

                        <Text style={styles.sectionTitle}>Review</Text>

                        {/* Dummy Reviews */}
                        {[1, 2].map((item) => (
                            <View key={item} style={styles.reviewCard}>
                                <View style={styles.reviewHeader}>
                                    <View style={styles.reviewerInfo}>
                                        <Image
                                            source={{ uri: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=2574&auto=format&fit=crop' }}
                                            style={styles.avatar}
                                        />
                                        <Text style={styles.reviewerName}>Mr. Jack</Text>
                                    </View>
                                    <Text style={styles.reviewDate}>Today</Text>
                                </View>
                                <View style={styles.starsRow}>
                                    {[1, 2, 3, 4, 5].map(s => <Ionicons key={s} name="star" size={14} color="#FF9529" style={{ marginRight: 2 }} />)}
                                </View>
                                <Text style={styles.reviewText}>
                                    The rental car was clean, reliable, and the service was quick and efficient. Overall, the experience was hassle-free and enjoyable.
                                </Text>
                            </View>
                        ))}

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
                            <View key={index} style={styles.serviceCard}>
                                <View>
                                    <Text style={styles.serviceName}>{index % 2 === 0 ? 'Hair Cut' : 'Hair Wash'}</Text>
                                    <View style={styles.serviceDetailsRow}>
                                        <Text style={styles.servicePrice}>{index % 2 === 0 ? '$10.00' : '$5.00'}</Text>
                                        <View style={styles.timeRow}>
                                            <Ionicons name="time-outline" size={14} color={colors.secondary} />
                                            <Text style={styles.serviceDuration}>30 Mins</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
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
                            <TouchableOpacity
                                key={index}
                                style={[styles.barberCard, selectedBarber === index && styles.selectedBarberCard]}
                                onPress={() => setSelectedBarber(selectedBarber === index ? null : index)}
                            >
                                <Image source={{ uri: barber.image }} style={styles.barberImage} />
                                <View style={styles.barberInfo}>
                                    <Text style={styles.barberName}>{barber.name}</Text>
                                    <Text style={styles.barberRole}>{barber.role}</Text>
                                </View>
                                {selectedBarber === index && (
                                    <Ionicons name="checkmark-circle" size={24} color="#235AFF" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                );
            case 'Photo':
                return (
                    <View style={styles.gridContainer}>
                        {images.concat(images).map((img, index) => (
                            <View key={index} style={styles.gridItem}>
                                <Image source={img} style={styles.gridImage} resizeMode="cover" />
                            </View>
                        ))}
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleFavorite} style={styles.iconButton}>
                    <Ionicons
                        name={isFavorite ? "heart" : "heart-outline"}
                        size={24}
                        color={isFavorite ? "red" : colors.black}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: selectedBarber !== null ? 100 : 20 }}>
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
                        {['Bio', 'Services', 'Barbers', 'Photo'].map((tab) => (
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


            {/* Footer Button (Only for Barbers tab when barber selected) */}
            {activeTab === 'Barbers' && selectedBarber !== null && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={() => {
                            const barbers = [
                                { name: 'John Doe', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' },
                                { name: 'Anna Lee', role: 'Hair Dresser', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2592&auto=format&fit=crop' },
                                { name: 'Ella Ford', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=2574&auto=format&fit=crop' },
                                { name: 'Marsh Donnell', role: 'Hair Specialist', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop' },
                            ];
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

            {/* Toast Notification */}
            {showToast && (
                <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
                    <Text style={styles.toastText}>This Salon is Added to Favorites</Text>
                </Animated.View>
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
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
        alignItems: 'center',
        marginBottom: 25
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
        backgroundColor: colors.lightGray,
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
        padding: 4,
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
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        justifyContent: 'space-between',
        paddingBottom: 40,
    },
    gridItem: {
        width: (width - 50) / 2,
        height: 180,
        marginBottom: 20,
        borderRadius: 15,
        overflow: 'hidden',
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
