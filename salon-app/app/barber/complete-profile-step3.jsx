import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
    Modal,
    TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { updateBarberProfile } from '../../src/services/auth';
import { useQueryClient } from '@tanstack/react-query';
import { uploadFile } from '../../src/services/storage';
import SignedImage from '../../src/components/common/SignedImage';
import PrimaryButton from '../../src/components/common/PrimaryButton';


const CompleteProfileStep3 = () => {
    const router = useRouter();
    useAuth();
    const queryClient = useQueryClient();

    const [portfolioImages, setPortfolioImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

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

    const handleComplete = async () => {
        if (portfolioImages.length === 0) {
            Alert.alert('Error', 'Please upload at least one work image to complete your profile.');
            return;
        }

        setLoading(true);
        try {
            const finalGallery = await Promise.all(
                portfolioImages.map(async (img) => {
                    // If it's a local URI, upload it
                    if (img.uri.startsWith('file:') || img.uri.startsWith('blob:')) {
                        const uploadResult = await uploadFile(img.uri, 'portfolio');
                        return uploadResult.imageKey;
                    }
                    // If it's already an image key, keep it
                    return img.uri;
                })
            );

            await updateBarberProfile({
                gallery: finalGallery,
                isOnboarded: true,
                onboardingStep: 4
            });

            await queryClient.refetchQueries({ queryKey: ['auth-status'] });

            setShowSuccessModal(true);
        } catch (error) {
            console.error('Finalize Onboarding failed:', error);
            Alert.alert('Error', 'Failed to complete onboarding. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoToDashboard = () => {
        setShowSuccessModal(false);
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

                <TouchableOpacity onPress={() => router.push('/barber/complete-profile-step2')} style={styles.backButton}>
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
                                <SignedImage imageKey={image.uri} style={styles.portfolioImage} />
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
                <PrimaryButton
                    title="Complete Onboarding"
                    onPress={handleComplete}
                    loading={loading}
                    disabled={portfolioImages.length === 0}
                />
            </View>

            {/* Success Modal */}
            <Modal
                visible={showSuccessModal}
                transparent={true}
                animationType="fade"
                onRequestClose={handleGoToDashboard}
            >
                <TouchableWithoutFeedback onPress={handleGoToDashboard}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.thankYouModal}>
                                <View style={styles.checkmarkCircle}>
                                    <Ionicons name="checkmark" size={50} color={colors.white} />
                                </View>
                                <Text style={styles.thankYouTitle}>Congratulations!</Text>
                                <Text style={styles.thankYouText}>Your profile is now complete. Welcome to the team!</Text>
                                <PrimaryButton
                                    title="Go to Dashboard"
                                    onPress={handleGoToDashboard}
                                    style={styles.backToHomeButton}
                                />
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView >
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    thankYouModal: {
        backgroundColor: colors.white,
        borderRadius: 25,
        padding: 40,
        marginHorizontal: 30,
        alignItems: 'center',
        alignSelf: 'center',
        width: '85%',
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
        width: '100%',
    },
});

export default CompleteProfileStep3;
