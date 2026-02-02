import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../../src/components/common/BottomTabs';
import { colors } from '../../src/constants/colors';
import { useAuthContext } from '../../src/context/AuthContext';

const Profile = () => {
    const router = useRouter();
    const { logout, user } = useAuthContext();
    const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'password'

    // Profile tab state
    const [profileImage, setProfileImage] = useState(null);
    const [fullName, setFullName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');

    // Password tab state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    const handleUpdate = () => {
        console.log('Update clicked for tab:', activeTab);
        // Handle update logic based on active tab
    };

    const getHeaderTitle = () => {
        switch (activeTab) {
            case 'profile':
                return 'Profile Settings';
            case 'password':
                return 'Password Setting';
            default:
                return 'Profile Settings';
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
                <TouchableOpacity
                    style={styles.tab}
                    onPress={() => setActiveTab('profile')}
                >
                    <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>
                        Profile
                    </Text>
                    {activeTab === 'profile' && <View style={styles.tabIndicator} />}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tab}
                    onPress={() => setActiveTab('password')}
                >
                    <Text style={[styles.tabText, activeTab === 'password' && styles.tabTextActive]}>
                        Password
                    </Text>
                    {activeTab === 'password' && <View style={styles.tabIndicator} />}
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <View style={styles.tabContent}>
                        {/* Profile Picture Upload */}
                        <TouchableOpacity
                            style={styles.profilePictureContainer}
                            onPress={pickProfileImage}
                        >
                            {profileImage ? (
                                <Image source={{ uri: profileImage }} style={styles.profileImage} />
                            ) : (
                                <View style={styles.profilePicturePlaceholder}>
                                    <Ionicons name="camera-outline" size={40} color="#999" />
                                </View>
                            )}
                        </TouchableOpacity>
                        <Text style={styles.uploadText}>Upload Profile Picture</Text>

                        {/* Full Name */}
                        <TextInput
                            style={styles.input}
                            placeholder="Your Full Name"
                            value={fullName}
                            onChangeText={setFullName}
                            placeholderTextColor="#999"
                        />

                        {/* Email */}
                        <TextInput
                            style={styles.input}
                            placeholder="Your Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            placeholderTextColor="#999"
                        />

                        {/* Phone */}
                        <TextInput
                            style={styles.input}
                            placeholder="Your Phone Number"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                            placeholderTextColor="#999"
                        />
                    </View>
                )}

                {/* Password Tab */}
                {activeTab === 'password' && (
                    <View style={styles.tabContent}>
                        {/* Current Password */}
                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Current Password"
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureTextEntry={!showCurrentPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity
                                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                            >
                                <Ionicons
                                    name={showCurrentPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={22}
                                    color="#999"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* New Password */}
                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="New Password"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showNewPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity
                                onPress={() => setShowNewPassword(!showNewPassword)}
                            >
                                <Ionicons
                                    name={showNewPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={22}
                                    color="#999"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                <Ionicons
                                    name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={22}
                                    color="#999"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Footer with Update and Logout Buttons */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.updateButton}
                    onPress={handleUpdate}
                >
                    <Text style={styles.updateButtonText}>Update</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={logout}
                >
                    <Ionicons name="log-out-outline" size={20} color="#FF4444" style={{ marginRight: 8 }} />
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Bottom Navigation */}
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
        paddingBottom: 220,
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
    footer: {
        position: 'absolute',
        bottom: 80,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingVertical: 15,
        gap: 12,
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
        borderWidth: 1,
        borderColor: '#FF4444',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
    },
    logoutButtonText: {
        color: '#FF4444',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default Profile;
