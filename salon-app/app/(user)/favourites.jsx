import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../../src/components/common/BottomTabs';
import SwipeableSalonCard from '../../src/components/user/SwipeableSalonCard';
import { colors } from '../../src/constants/colors';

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
});

export default Favourites;


