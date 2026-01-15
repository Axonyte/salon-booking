import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    Image,
    PanResponder,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { colors } from '../src/constants/colors';

const SwipeableSalonCard = ({ item, onRemove, onPress }) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const [isRemoving, setIsRemoving] = useState(false);

    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dx) > 5;
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dx < 0) {
                    translateX.setValue(Math.max(gestureState.dx, -100));
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dx < -50) {
                    Animated.spring(translateX, {
                        toValue: -100,
                        useNativeDriver: true,
                        tension: 50,
                        friction: 8,
                    }).start();
                } else {
                    Animated.spring(translateX, {
                        toValue: 0,
                        useNativeDriver: true,
                        tension: 50,
                        friction: 8,
                    }).start();
                }
            },
        })
    ).current;

    const handleRemove = () => {
        setIsRemoving(true);
        Animated.timing(translateX, {
            toValue: -500,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            onRemove(item.id);
        });
    };

    return (
        <View style={styles.swipeContainer}>
            <View style={styles.removeButtonContainer}>
                <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
                    <Ionicons name="trash-outline" size={24} color="#FA5252" />
                    <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
            </View>
            <Animated.View
                style={[
                    styles.salonCardWrapper,
                    { transform: [{ translateX }] }
                ]}
                {...panResponder.panHandlers}
            >
                <TouchableOpacity
                    style={styles.salonCard}
                    onPress={onPress}
                    activeOpacity={0.7}
                >
                    <Image source={{ uri: item.image }} style={styles.salonImage} />
                    <View style={styles.salonInfo}>
                        <View style={styles.salonHeaderRow}>
                            <Text style={styles.salonName}>{item.name}</Text>
                            <Text style={styles.distanceText}>{item.distance}</Text>
                        </View>
                        <View style={styles.locationRow}>
                            <Ionicons name="location-outline" size={16} color="#BCBCBC" />
                            <Text style={styles.locationText}>{item.location}</Text>
                        </View>
                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={16} color="#FFD700" />
                            <Text style={styles.ratingText}>{item.rating} <Text style={styles.reviewCount}>({item.reviews})</Text></Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
};

const Favourites = () => {
    const router = useRouter();
    const [favouriteSalons, setFavouriteSalons] = useState([
        {
            id: '1',
            name: 'Hair Avenue',
            location: 'Lakewood, California',
            distance: '2 km',
            rating: 4.7,
            reviews: 312,
            image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop'
        },
        {
            id: '2',
            name: "Valeria's Beauty Salon",
            location: 'Lakewood, California',
            distance: '2 km',
            rating: 4.7,
            reviews: 312,
            image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2670&auto=format&fit=crop'
        },
        {
            id: '3',
            name: 'CL Salon',
            location: 'Lakewood, California',
            distance: '3.2 km',
            rating: 4.7,
            reviews: 312,
            image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2669&auto=format&fit=crop'
        },
        {
            id: '4',
            name: 'Salon Row',
            location: 'Lakewood, California',
            distance: '2 km',
            rating: 4.7,
            reviews: 312,
            image: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?q=80&w=2670&auto=format&fit=crop'
        }
    ]);

    const handleRemove = (id) => {
        setFavouriteSalons(prev => prev.filter(salon => salon.id !== id));
    };

    const handleSalonPress = (item) => {
        router.push({
            pathname: '/salon-details',
            params: { salon: JSON.stringify(item) }
        });
    };

    const renderSalonCard = ({ item }) => (
        <SwipeableSalonCard
            item={item}
            onRemove={handleRemove}
            onPress={() => handleSalonPress(item)}
        />
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Favourites</Text>
            </View>

            <FlatList
                data={favouriteSalons}
                renderItem={renderSalonCard}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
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
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    swipeContainer: {
        marginBottom: 20,
        position: 'relative',
    },
    removeButtonContainer: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeButton: {
        backgroundColor: 'rgba(250, 82, 82, 0.1)',
        width: 80,
        height: '90%',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 5,
    },
    removeButtonText: {
        color: '#FA5252',
        fontSize: 12,
        fontFamily: 'Inter_600SemiBold',
    },
    salonCardWrapper: {
        backgroundColor: colors.white,
    },
    salonCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 12,
        flexDirection: 'row',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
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
    salonHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    salonName: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    distanceText: {
        fontSize: 12,
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    locationText: {
        fontSize: 14,
        color: '#8F8F8F',
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 5,
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    reviewCount: {
        fontWeight: '400',
        color: '#BCBCBC',
        fontFamily: 'Inter_400Regular',
    },
});

export default Favourites;
