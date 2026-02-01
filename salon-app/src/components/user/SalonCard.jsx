import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';
import useBookingStore from '../../store/useBookingStore';
import { useGalleryFirstImage } from '../../hooks/customer/useGalleryFirstImage';

const SalonCard = (props) => {
    const { id, name, address, rating, reviews, distance, image: propsImage, branchId } = props;
    const router = useRouter();
    const setSalon = useBookingStore((state) => state.setSalon);

    const { displayImage } = useGalleryFirstImage(branchId, propsImage);

    const imageSource = typeof displayImage === 'string' ? { uri: displayImage } : displayImage;

    const handlePress = () => {
        setSalon({
            id,
            name,
            address,
            rating,
            reviews,
            branchId: branchId || id,
            image: typeof displayImage === 'string' ? displayImage : ""
        });
        router.push({
            pathname: '/salon-details'
        });
    };

    return (
        <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.9}>
            {imageSource?.uri ? (
                <Image
                    source={imageSource}
                    style={styles.image}
                />
            ) : (
                <View style={[styles.image, styles.placeholderContainer]}>
                    <Ionicons name="images-outline" size={24} color={colors.secondary} />
                    <Text style={styles.placeholderText}>No Image</Text>
                </View>
            )}
            <View style={styles.infoContainer}>
                <Text style={styles.name}>{name}</Text>
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={14} color={colors.secondary} />
                    <Text style={styles.address} numberOfLines={1}>{address}</Text>
                </View>
                <View style={styles.ratingRow}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={styles.rating}>{rating}</Text>
                    <Text style={styles.reviews}>({reviews})</Text>
                </View>
            </View>
            <Text style={styles.distance}>{distance}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderRadius: 10,
        marginBottom: 15,
        overflow: 'hidden',
        padding: 10,
        borderWidth: 1,
        borderColor: colors.lightGray,
        alignItems: 'center',
    },
    image: {
        width: 90,
        height: 90,
        borderRadius: 10,
        backgroundColor: colors.lightGray,
    },
    infoContainer: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 5,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    address: {
        fontSize: 13,
        color: colors.secondary,
        marginLeft: 4,
        flex: 1,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rating: {
        fontSize: 13,
        fontWeight: 'bold',
        color: colors.black,
        marginLeft: 4,
    },
    reviews: {
        fontSize: 13,
        color: colors.secondary,
        marginLeft: 2,
    },
    distance: {
        position: 'absolute',
        top: 15,
        right: 15,
        fontSize: 12,
        color: colors.secondary,
    },
    placeholderContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.lightGray,
    },
    placeholderText: {
        fontSize: 10,
        color: colors.secondary,
        marginTop: 4,
    },
});

export default SalonCard;

