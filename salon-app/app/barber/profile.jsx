import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState, useEffect } from 'react';
import {
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarberBottomNav from '../../src/components/barber/BottomNav';
import { colors } from '../../src/constants/colors';
import { clearAuth } from '../../src/utils/storage';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { updateBarberProfile, changeBarberPassword } from '../../src/services/auth';
import { useSignedUrl } from '../../src/hooks/useSignedUrl';
import { uploadFile } from '../../src/services/storage';

const SignedImage = ({ imageKey, style }) => {
    const { data: signedUrl } = useSignedUrl(imageKey);
    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        setError(false);
    }, [imageKey]);

    const uri = error ? null : (signedUrl || (imageKey?.startsWith('http') || imageKey?.startsWith('blob:') || imageKey?.startsWith('file:') ? imageKey : null));

    if (!uri) return <View style={[style, { backgroundColor: '#f0f0f0' }]} />;

    return (
        <Image
            source={{ uri }}
            style={style}
            onError={() => {
                if (uri?.startsWith('blob:') || uri?.startsWith('file:')) {
                    setError(true);
                }
            }}
        />
    );
};

const BarberProfile = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'gallery', 'password'
    const [loading, setLoading] = useState(false);

    // Profile tab state
    const [profileImage, setProfileImage] = useState(null);
    const [fullName, setFullName] = useState('');
    const [bio, setBio] = useState('');
    const [experience, setExperience] = useState('+1 Year');
    const [selectedDays, setSelectedDays] = useState([]);
    const [startTime, setStartTime] = useState('9:00 AM');
    const [endTime, setEndTime] = useState('5:00 PM');
    const [showExperiencePicker, setShowExperiencePicker] = useState(false);

    // Gallery tab state
    const [galleryImages, setGalleryImages] = useState([]);

    // Password tab state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const experienceOptions = ['+1 Year', '+2 Years', '+3 Years', '+4 Years', '+5 Years', '+6 Years', '+7 Years', '+8 Years', '+9 Years', '+10 Years'];

    useEffect(() => {
        if (user) {
            setFullName(user.name || '');
            setBio(user.bio || '');
            setExperience(user.experience || '+1 Year');
            setProfileImage(user.avatar || null);
            setGalleryImages(user.gallery || []);

            if (user.workingHours) {
                const activeDays = Object.keys(user.workingHours).filter(day => user.workingHours[day].active);
                setSelectedDays(activeDays);
                const firstDay = activeDays[0] || 'Monday';
                setStartTime(user.workingHours[firstDay]?.start || '9:00 AM');
                setEndTime(user.workingHours[firstDay]?.end || '5:00 PM');
            }
        }
    }, [user]);

    const pickProfileImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const pickGalleryImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            setGalleryImages([...galleryImages, result.assets[0].uri]);
        }
    };

    const removeGalleryImage = (index) => {
        setGalleryImages(galleryImages.filter((_, i) => i !== index));
    };

    const toggleDay = (day) => {
        if (selectedDays.includes(day)) {
            setSelectedDays(selectedDays.filter(d => d !== day));
        } else {
            setSelectedDays([...selectedDays, day]);
        }
    };

    const selectExperience = (exp) => {
        setExperience(exp);
        setShowExperiencePicker(false);
    };

    const handleUpdate = async () => {
        setLoading(true);
        try {
            if (activeTab === 'profile') {
                let avatarKey = profileImage;
                if (profileImage && (profileImage.startsWith('file:') || profileImage.startsWith('blob:'))) {
                    const uploadResult = await uploadFile(profileImage, 'avatars');
                    avatarKey = uploadResult.imageKey;
                }

                const workingHours = {};
                weekDays.forEach(day => {
                    workingHours[day] = {
                        active: selectedDays.includes(day),
                        start: startTime,
                        end: endTime
                    };
                });

                await updateBarberProfile({
                    name: fullName,
                    bio,
                    experience,
                    workingHours,
                    avatar: avatarKey
                });
                Alert.alert('Success', 'Profile updated successfully');
            } else if (activeTab === 'gallery') {
                const finalGallery = await Promise.all(
                    galleryImages.map(async (img) => {
                        if (img.startsWith('file:') || img.startsWith('blob:')) {
                            const uploadResult = await uploadFile(img, 'portfolio');
                            return uploadResult.imageKey;
                        }
                        return img;
                    })
                );

                await updateBarberProfile({ gallery: finalGallery });
                Alert.alert('Success', 'Gallery updated successfully');
            } else if (activeTab === 'password') {
                if (newPassword !== confirmPassword) {
                    Alert.alert('Error', 'New passwords do not match');
                    return;
                }
                await changeBarberPassword({
                    currentPassword,
                    newPassword
                });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                Alert.alert('Success', 'Password changed successfully');
            }
            await queryClient.invalidateQueries({ queryKey: ['auth-status'] });
        } catch (error) {
            console.error('Update failed:', error);
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            router.replace('/auth/role-selection');
        } catch (err) {
            console.error('LOGOUT ERROR:', err);
        }
    };

    const getHeaderTitle = () => {
        switch (activeTab) {
            case 'profile': return 'Profile Settings';
            case 'gallery': return 'Gallery Settings';
            case 'password': return 'Password Setting';
            default: return 'Profile Settings';
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
            </View>

            {/* Tab Navigation */}
            <View style={styles.tabContainer}>
                <TouchableOpacity style={styles.tab} onPress={() => setActiveTab('profile')}>
                    <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>Profile</Text>
                    {activeTab === 'profile' && <View style={styles.tabIndicator} />}
                </TouchableOpacity>

                <TouchableOpacity style={styles.tab} onPress={() => setActiveTab('gallery')}>
                    <Text style={[styles.tabText, activeTab === 'gallery' && styles.tabTextActive]}>Gallery</Text>
                    {activeTab === 'gallery' && <View style={styles.tabIndicator} />}
                </TouchableOpacity>

                <TouchableOpacity style={styles.tab} onPress={() => setActiveTab('password')}>
                    <Text style={[styles.tabText, activeTab === 'password' && styles.tabTextActive]}>Password</Text>
                    {activeTab === 'password' && <View style={styles.tabIndicator} />}
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <View style={styles.tabContent}>
                        <TouchableOpacity style={styles.profilePictureContainer} onPress={pickProfileImage}>
                            {profileImage ? (
                                <SignedImage imageKey={profileImage} style={styles.profileImage} />
                            ) : (
                                <View style={styles.profilePicturePlaceholder}>
                                    <Ionicons name="camera-outline" size={40} color="#999" />
                                </View>
                            )}
                        </TouchableOpacity>
                        <Text style={styles.uploadText}>Upload Profile Picture</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Your Full Name"
                            value={fullName}
                            onChangeText={setFullName}
                            placeholderTextColor="#999"
                        />

                        <TextInput
                            style={[styles.input, styles.bioInput]}
                            placeholder="Enter Your Bio"
                            value={bio}
                            onChangeText={setBio}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            placeholderTextColor="#999"
                        />

                        <TouchableOpacity style={styles.pickerContainer} onPress={() => setShowExperiencePicker(true)}>
                            <Text style={styles.pickerText}>Enter Your Experience ({experience})</Text>
                            <Ionicons name="chevron-down" size={20} color="#999" />
                        </TouchableOpacity>

                        <Text style={styles.sectionTitle}>Available Week Days Time</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll} contentContainerStyle={styles.daysContainer}>
                            {weekDays.map((day) => (
                                <TouchableOpacity
                                    key={day}
                                    style={[styles.dayButton, selectedDays.includes(day) && styles.dayButtonActive]}
                                    onPress={() => toggleDay(day)}
                                >
                                    <Text style={[styles.dayButtonText, selectedDays.includes(day) && styles.dayButtonTextActive]}>{day}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <Text style={styles.sectionTitle}>Select Your Time</Text>
                        <View style={styles.timeContainer}>
                            <View style={styles.timeInput}>
                                <Ionicons name="time-outline" size={20} color="#999" />
                                <TextInput
                                    style={styles.timeTextInput}
                                    placeholder="Start Time"
                                    value={startTime}
                                    onChangeText={setStartTime}
                                    placeholderTextColor="#999"
                                />
                            </View>

                            <View style={styles.timeInput}>
                                <Ionicons name="time-outline" size={20} color="#999" />
                                <TextInput
                                    style={styles.timeTextInput}
                                    placeholder="End Time"
                                    value={endTime}
                                    onChangeText={setEndTime}
                                    placeholderTextColor="#999"
                                />
                            </View>
                        </View>
                    </View>
                )}

                {/* Gallery Tab */}
                {activeTab === 'gallery' && (
                    <View style={styles.tabContent}>
                        <TouchableOpacity style={styles.galleryUploadArea} onPress={pickGalleryImage}>
                            <Ionicons name="camera-outline" size={40} color="#999" />
                            <Text style={styles.galleryUploadText}>Upload Portfolio Picture</Text>
                        </TouchableOpacity>

                        {galleryImages.length > 0 && (
                            <View style={styles.galleryGrid}>
                                {galleryImages.map((image, index) => (
                                    <View key={index} style={styles.galleryImageContainer}>
                                        <SignedImage imageKey={image} style={styles.galleryImage} />
                                        <TouchableOpacity style={styles.deleteButton} onPress={() => removeGalleryImage(index)}>
                                            <Ionicons name="close" size={16} color="#fff" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                )}

                {/* Password Tab */}
                {activeTab === 'password' && (
                    <View style={styles.tabContent}>
                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Current Password"
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureTextEntry={!showCurrentPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                                <Ionicons name={showCurrentPassword ? 'eye-outline' : 'eye-off-outline'} size={22} color="#999" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="New Password"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showNewPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                                <Ionicons name={showNewPassword ? 'eye-outline' : 'eye-off-outline'} size={22} color="#999" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                <Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={22} color="#999" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Update & Logout Buttons */}
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity style={[styles.updateButton, loading && { opacity: 0.7 }]} onPress={handleUpdate} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.updateButtonText}>Update</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={20} color="#FF4444" />
                        <Text style={styles.logoutButtonText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Experience Picker Modal */}
            <Modal visible={showExperiencePicker} transparent={true} animationType="slide" onRequestClose={() => setShowExperiencePicker(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowExperiencePicker(false)}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Experience</Text>
                            <TouchableOpacity onPress={() => setShowExperiencePicker(false)}>
                                <Ionicons name="close" size={24} color={colors.black} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {experienceOptions.map((option) => (
                                <TouchableOpacity key={option} style={styles.modalOption} onPress={() => selectExperience(option)}>
                                    <Text style={styles.modalOptionText}>{option}</Text>
                                    {experience === option && <Ionicons name="checkmark" size={24} color="#235AFF" />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Bottom Navigation */}
            <BarberBottomNav activeRoute="/barber/profile" />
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
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        position: 'relative',
    },
    tabText: {
        fontSize: 16,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    tabTextActive: {
        color: '#235AFF',
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: '#235AFF',
    },
    scrollContent: {
        paddingBottom: 100,
    },
    tabContent: {
        paddingHorizontal: 20,
        paddingTop: 30,
    },
    profilePictureContainer: {
        alignSelf: 'center',
        marginBottom: 10,
    },
    profilePicturePlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAFAFA',
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    uploadText: {
        textAlign: 'center',
        fontSize: 14,
        color: '#666',
        marginBottom: 30,
        fontFamily: 'Inter_400Regular',
    },
    input: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 15,
        fontSize: 15,
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_400Regular',
    },
    bioInput: {
        height: 100,
        paddingTop: 15,
    },
    pickerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 15,
        marginBottom: 20,
    },
    pickerText: {
        fontSize: 15,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    daysScroll: {
        marginBottom: 25,
    },
    daysContainer: {
        gap: 10,
    },
    dayButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#F5F5F5',
    },
    dayButtonActive: {
        backgroundColor: '#235AFF',
    },
    dayButtonText: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'Inter_400Regular',
    },
    dayButtonTextActive: {
        color: colors.white,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    timeContainer: {
        flexDirection: 'row',
        gap: 15,
        marginBottom: 25,
    },
    timeInput: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 15,
        gap: 10,
    },
    timeTextInput: {
        flex: 1,
        fontSize: 15,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    timeText: {
        fontSize: 15,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    galleryUploadArea: {
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        borderRadius: 12,
        paddingVertical: 60,
        alignItems: 'center',
        marginBottom: 30,
        backgroundColor: '#FAFAFA',
    },
    galleryUploadText: {
        marginTop: 10,
        fontSize: 14,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    galleryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
    },
    galleryImageContainer: {
        position: 'relative',
        width: '30%',
        aspectRatio: 1,
    },
    galleryImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    deleteButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    passwordInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 15,
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        fontSize: 15,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    buttonsContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    updateButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    updateButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#FF4444',
        borderRadius: 12,
        paddingVertical: 14,
        marginTop: 12,
        gap: 8,
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FF4444',
        fontFamily: 'Inter_600SemiBold',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
        maxHeight: '60%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_700Bold',
    },
    modalOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    modalOptionText: {
        fontSize: 16,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
});

export default BarberProfile;
