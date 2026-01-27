import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const CompleteProfileStep3 = () => {
    const router = useRouter();
    const [portfolioImages, setPortfolioImages] = useState([]);

    const pickImages = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 1,
        });

        if (!result.canceled) {
            const newImages = result.assets.map((asset, index) => ({
                id: Date.now() + index,
                uri: asset.uri,
            }));
            setPortfolioImages([...portfolioImages, ...newImages]);
        }
    };

    const removeImage = (imageId) => {
        setPortfolioImages(portfolioImages.filter(img => img.id !== imageId));
    };

    const handleComplete = () => {
        // In a real app, you would submit all the profile data to backend here
        console.log('Profile completed!');
        console.log('Portfolio images:', portfolioImages);

        // Navigate to barber dashboard
        router.replace('/barber/dashboard');
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <View style={styles.stepIndicatorContainer}>
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                    </View>
                    <Text style={styles.stepText}>Step 3 Of 3</Text>
                </View>

                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Upload Your Work</Text>

                {/* Upload Area */}
                <TouchableOpacity style={styles.uploadArea} onPress={pickImages}>
                    <Ionicons name="camera-outline" size={40} color="#C0C0C0" />
                    <Text style={styles.uploadText}>Upload Portfolio Picture</Text>
                </TouchableOpacity>

                {/* Portfolio Images Grid */}
                {portfolioImages.length > 0 && (
                    <View style={styles.imagesGrid}>
                        {portfolioImages.map((image) => (
                            <View key={image.id} style={styles.imageContainer}>
                                <Image source={{ uri: image.uri }} style={styles.portfolioImage} />
                                <TouchableOpacity
                                    style={styles.removeImageButton}
                                    onPress={() => removeImage(image.id)}
                                >
                                    <Ionicons name="close" size={16} color={colors.white} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Footer with Complete Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.completeButton}
                    onPress={handleComplete}
                >
                    <Text style={styles.completeButtonText}>Complete</Text>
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
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 15,
        gap: 20,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: -5, // Align with left edge better
    },
    backButtonText: {
        fontSize: 18,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
        marginLeft: 5,
    },
    stepIndicatorContainer: {
        flexDirection: 'row',
        gap: 8,
        width: '40%',
    },
    stepBar: {
        flex: 1,
        height: 6,
        backgroundColor: '#D1DFFF', // Lighter blue for inactive
        borderRadius: 3,
    },
    stepBarActive: {
        backgroundColor: '#235AFF',
    },
    stepText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_500Medium',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 30,
        fontFamily: 'Inter_700Bold',
    },
    uploadArea: {
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        borderRadius: 12,
        paddingVertical: 60,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAFA',
        marginBottom: 30,
    },
    uploadText: {
        fontSize: 14,
        color: '#999',
        marginTop: 10,
        fontFamily: 'Inter_400Regular',
    },
    imagesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    imageContainer: {
        position: 'relative',
        width: 100,
        height: 100,
    },
    portfolioImage: {
        width: 100,
        height: 100,
        borderRadius: 12,
    },
    removeImageButton: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.black,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    completeButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#235AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    completeButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default CompleteProfileStep3;


