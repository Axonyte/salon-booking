import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    Alert,
    Keyboard,
    Platform,
    Modal,
    Pressable,
    Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { updateBarberProfile } from '../../src/services/auth';
import { useQueryClient } from '@tanstack/react-query';
import { useSignedUrl } from '../../src/hooks/useSignedUrl';
import { uploadFile } from '../../src/services/storage';

const CompleteProfileStep1 = () => {
    const router = useRouter();
    const { user, logout } = useAuth();
    const queryClient = useQueryClient();

    // Form state pre-filled from user profile
    const [profileImage, setProfileImage] = useState(user?.avatar || null);
    const [fullName, setFullName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [experience, setExperience] = useState(user?.experience || '');
    const [showExperienceDropdown, setShowExperienceDropdown] = useState(false);

    // Available days state
    const initialDays = user?.workingHours ? Object.keys(user.workingHours).filter(day => user.workingHours[day].active) : [];
    const [selectedDays, setSelectedDays] = useState(initialDays);

    // Time selection state
    const [startTime, setStartTime] = useState(user?.workingHours?.Monday?.start || '09:00 AM');
    const [endTime, setEndTime] = useState(user?.workingHours?.Monday?.end || '05:00 PM');
    const [showPicker, setShowPicker] = useState(false);
    const [pickerType, setPickerType] = useState('start'); // 'start' or 'end'
    const [tempTime, setTempTime] = useState(new Date());
    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(300));

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Resolve signed URL if profileImage is a key
    const { data: resolvedAvatarUrl } = useSignedUrl(profileImage);

    useEffect(() => {
        if (user) {
            if (user.avatar) setProfileImage(user.avatar);
            if (user.name) setFullName(user.name);
            if (user.bio) setBio(user.bio);
            if (user.experience) setExperience(user.experience);
            if (user.workingHours) {
                const activeDays = Object.keys(user.workingHours).filter(day => user.workingHours[day].active);
                setSelectedDays(activeDays);
                const firstDay = activeDays[0] || 'Monday';
                setStartTime(user.workingHours[firstDay]?.start || '09:00 AM');
                setEndTime(user.workingHours[firstDay]?.end || '05:00 PM');
            }
        }
    }, [user, router]);

    const experienceOptions = [
        '1 Year', '2 Years', '3 Years', '4 Years', '5 Years',
        '6 Years', '7 Years', '8 Years', '9 Years', '10+ Years',
    ];

    const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
            if (errors.profileImage) setErrors(prev => ({ ...prev, profileImage: null }));
        }
    };

    const toggleDay = (day) => {
        if (selectedDays.includes(day)) {
            setSelectedDays(selectedDays.filter(d => d !== day));
        } else {
            setSelectedDays([...selectedDays, day]);
        }
        if (errors.selectedDays) setErrors(prev => ({ ...prev, selectedDays: null }));
    };

    const validate = () => {
        const newErrors = {};
        if (!profileImage) newErrors.profileImage = 'Profile picture is required';
        if (!fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!bio.trim()) newErrors.bio = 'Bio is required';
        if (!experience) newErrors.experience = 'Experience is required';
        if (selectedDays.length === 0) newErrors.selectedDays = 'Please select at least one working day';
        if (!startTime) newErrors.startTime = 'Start time is required';
        if (!endTime) newErrors.endTime = 'End time is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Helper to format Date to "HH:mm AM/PM"
    const formatTime = (date) => {
        let hours = date.getHours();
        let minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        minutes = minutes < 10 ? '0' + minutes : minutes;
        return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    };

    // Helper to parse "HH:mm AM/PM" to Date
    const parseTime = (timeStr) => {
        const [time, ampm] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (ampm === 'PM' && hours < 12) hours += 12;
        if (ampm === 'AM' && hours === 12) hours = 0;
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    };

    const onTimeChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            closePicker();
            if (selectedDate) {
                const formatted = formatTime(selectedDate);
                if (pickerType === 'start') {
                    setStartTime(formatted);
                    if (errors.startTime) setErrors(prev => ({ ...prev, startTime: null }));
                } else {
                    setEndTime(formatted);
                    if (errors.endTime) setErrors(prev => ({ ...prev, endTime: null }));
                }
            }
        } else {
            // iOS: Update temp time while picker is open
            if (selectedDate) setTempTime(selectedDate);
        }
    };

    const handleDone = () => {
        const formatted = formatTime(tempTime);
        if (pickerType === 'start') {
            setStartTime(formatted);
            if (errors.startTime) setErrors(prev => ({ ...prev, startTime: null }));
        } else {
            setEndTime(formatted);
            if (errors.endTime) setErrors(prev => ({ ...prev, endTime: null }));
        }
        closePicker();
    };

    const openPicker = (type) => {
        Keyboard.dismiss();
        setPickerType(type);
        setTempTime(parseTime(type === 'start' ? startTime : endTime));
        setShowPicker(true);
        
        // Animate in
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start();
    };

    const closePicker = () => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 300,
                duration: 250,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowPicker(false);
        });
    };

    const handleNext = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            const workingHours = {};
            weekDays.forEach(day => {
                workingHours[day] = {
                    active: selectedDays.includes(day),
                    start: startTime,
                    end: endTime
                };
            });

            let avatarKey = profileImage;

            // If it's a local URI, upload it first
            if (profileImage && (profileImage.startsWith('file:') || profileImage.startsWith('blob:'))) {
                const uploadResult = await uploadFile(profileImage, 'avatars');
                avatarKey = uploadResult.imageKey;
            }

            await updateBarberProfile({
                name: fullName,
                bio,
                experience,
                workingHours,
                avatar: avatarKey,
                onboardingStep: 2
            });

            await queryClient.refetchQueries({ queryKey: ['auth-status'] });
            router.push('/barber/complete-profile-step2');
        } catch (error) {
            console.error('Update Step 1 failed:', error);
            Alert.alert('Error', 'Failed to save profile information. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <View style={styles.stepIndicatorContainer}>
                        <View style={[styles.stepBar, styles.stepBarActive]} />
                        <View style={styles.stepBar} />
                        <View style={styles.stepBar} />
                    </View>
                    <Text style={styles.stepText}>Step 1 Of 3</Text>
                </View>

                <TouchableOpacity
                    onPress={() => {
                        Alert.alert(
                            'Logout',
                            'Are you sure you want to logout? Your progress will be saved.',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Logout', onPress: () => logout(), style: 'destructive' }
                            ]
                        );
                    }}
                    style={styles.backButton}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false} 
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>Complete Your Profile</Text>

                {/* Section 1: Profile Information */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={[styles.profileImageContainer, errors.profileImage && styles.imageError]}
                        onPress={pickImage}
                    >
                        {profileImage ? (
                            <Image
                                source={{
                                    uri: resolvedAvatarUrl || (profileImage.startsWith('http') || profileImage.startsWith('blob:') || profileImage.startsWith('file:') ? profileImage : null)
                                }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="camera-outline" size={40} color={errors.profileImage ? "#FF3B30" : "#C0C0C0"} />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={[styles.uploadText, errors.profileImage && { color: '#FF3B30' }]}>
                        {errors.profileImage || 'Upload Profile Picture'}
                    </Text>

                    <View style={[styles.inputContainer, errors.fullName && styles.inputError]}>
                        <TextInput
                            placeholder="Your Full Name"
                            placeholderTextColor="#999"
                            style={styles.input}
                            value={fullName}
                            onChangeText={(text) => {
                                setFullName(text);
                                if (errors.fullName) setErrors(prev => ({ ...prev, fullName: null }));
                            }}
                        />
                    </View>
                    {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}

                    <View style={[styles.inputContainer, errors.bio && styles.inputError]}>
                        <TextInput
                            placeholder="Enter Your Bio (Min 20 characters)"
                            placeholderTextColor="#999"
                            style={[styles.input, styles.bioInput]}
                            value={bio}
                            onChangeText={(text) => {
                                setBio(text);
                                if (errors.bio) setErrors(prev => ({ ...prev, bio: null }));
                            }}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                        />
                    </View>
                    {errors.bio && <Text style={styles.errorText}>{errors.bio}</Text>}

                    <TouchableOpacity
                        style={[styles.inputContainer, errors.experience && styles.inputError]}
                        onPress={() => setShowExperienceDropdown(!showExperienceDropdown)}
                    >
                        <Text style={[styles.input, experience ? styles.selectedText : styles.placeholderText]}>
                            {experience || 'Enter Your Experience (+1 Year)'}
                        </Text>
                        <Ionicons name="chevron-down" size={20} color="#999" style={styles.dropdownIcon} />
                    </TouchableOpacity>
                    {errors.experience && <Text style={styles.errorText}>{errors.experience}</Text>}

                    {showExperienceDropdown && (
                        <View style={styles.dropdown}>
                            <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                                {experienceOptions.map((option, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.dropdownItem}
                                        onPress={() => {
                                            setExperience(option);
                                            setShowExperienceDropdown(false);
                                            if (errors.experience) setErrors(prev => ({ ...prev, experience: null }));
                                        }}
                                    >
                                        <Text style={styles.dropdownItemText}>{option}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>

                {/* Section 2: Available Week Days Time */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Available Week Days Time</Text>
                    {errors.selectedDays && <Text style={[styles.errorText, { marginBottom: 10 }]}>{errors.selectedDays}</Text>}
                    <View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.daysContainer}
                        >
                            {weekDays.map((day, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.dayButton,
                                        selectedDays.includes(day) && styles.dayButtonSelected,
                                        errors.selectedDays && !selectedDays.includes(day) && { borderColor: '#FF3B3030' }
                                    ]}
                                    onPress={() => toggleDay(day)}
                                >
                                    <Text style={[
                                        styles.dayButtonText,
                                        selectedDays.includes(day) && styles.dayButtonTextSelected
                                    ]}>
                                        {day}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>

                {/* Section 3: Select Your Time */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Select Your Time</Text>
                    <View style={styles.timePickersRow}>
                        <TouchableOpacity
                            style={[styles.timePickerButton, errors.startTime && styles.inputError]}
                            onPress={() => openPicker('start')}
                        >
                            <Text style={styles.timePickerLabel}>Start Time</Text>
                            <View style={styles.timePickerValue}>
                                <Text style={styles.timePickerText}>{startTime}</Text>
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.timePickerButton, errors.endTime && styles.inputError]}
                            onPress={() => openPicker('end')}
                        >
                            <Text style={styles.timePickerLabel}>End Time</Text>
                            <View style={styles.timePickerValue}>
                                <Text style={styles.timePickerText}>{endTime}</Text>
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <Modal
                        visible={showPicker}
                        transparent={true}
                        animationType="none"
                    >
                        <View style={{ flex: 1 }}>
                            <Animated.View 
                                style={[
                                    styles.modalOverlay,
                                    { opacity: fadeAnim }
                                ]}
                            >
                                <Pressable 
                                    style={{ flex: 1 }} 
                                    onPress={closePicker} 
                                />
                            </Animated.View>
                            
                            <Animated.View 
                                style={[
                                    styles.timePickerModal,
                                    { transform: [{ translateY: slideAnim }] }
                                ]}
                            >
                                <View style={styles.timePickerHeader}>
                                    <TouchableOpacity onPress={closePicker}>
                                        <Text style={{ color: '#999' }}>Cancel</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.timePickerTitle}>
                                        Select {pickerType === 'start' ? 'Start' : 'End'} Time
                                    </Text>
                                    <TouchableOpacity onPress={handleDone}>
                                        <Text style={styles.timePickerDone}>Done</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.webTimePickerContainer}>
                                    <DateTimePicker
                                        value={tempTime}
                                        mode="time"
                                        is24Hour={false}
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={onTimeChange}
                                        style={styles.timePicker}
                                    />
                                </View>
                            </Animated.View>
                        </View>
                    </Modal>
                </View>
            </ScrollView>

            {/* Footer with Next Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.nextButton, loading && { opacity: 0.7 }]}
                    onPress={handleNext}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.nextButtonText}>Next</Text>
                    )}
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
    section: {
        marginBottom: 30,
    },
    profileImageContainer: {
        alignSelf: 'center',
        marginBottom: 10,
    },
    profileImagePlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAFAFA',
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    uploadText: {
        textAlign: 'center',
        fontSize: 14,
        color: colors.black,
        marginBottom: 25,
        fontFamily: 'Inter_400Regular',
    },
    inputContainer: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 15,
        paddingHorizontal: 15,
        marginBottom: 10,
        backgroundColor: colors.white,
    },
    inputError: {
        borderColor: '#FF3B30',
    },
    imageError: {
        borderColor: '#FF3B30',
        borderStyle: 'solid',
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 12,
        marginBottom: 10,
        marginLeft: 5,
        fontFamily: 'Inter_400Regular',
    },
    input: {
        paddingVertical: 14,
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    bioInput: {
        minHeight: 80,
        paddingTop: 14,
    },
    placeholderText: {
        color: '#999',
    },
    selectedText: {
        color: colors.black,
    },
    dropdownIcon: {
        position: 'absolute',
        right: 15,
        top: '50%',
        transform: [{ translateY: -10 }],
    },
    dropdown: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        backgroundColor: colors.white,
        maxHeight: 200,
        marginBottom: 15,
    },
    dropdownScroll: {
        maxHeight: 200,
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    dropdownItemText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_400Regular',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        fontFamily: 'Inter_700Bold',
    },
    daysContainer: {
        gap: 10,
        paddingRight: 20,
    },
    dayButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        backgroundColor: colors.white,
    },
    dayButtonSelected: {
        backgroundColor: '#235AFF',
        borderColor: '#235AFF',
    },
    dayButtonText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    dayButtonTextSelected: {
        color: colors.white,
    },
    timePickersRow: {
        flexDirection: 'row',
        gap: 12,
    },
    timePickerButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        padding: 15,
        backgroundColor: colors.white,
    },
    timePickerLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 8,
        fontFamily: 'Inter_400Regular',
    },
    timePickerValue: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    timePickerText: {
        fontSize: 14,
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    modalOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalBlur: {
        flex: 1,
    },
    timePickerModal: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 40,
    },
    timePickerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    timePickerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    timePickerDone: {
        fontSize: 16,
        color: '#235AFF',
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    webTimePickerContainer: {
        padding: 20,
    },
    timePicker: {
        width: '100%',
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
    nextButton: {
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
    nextButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
});

export default CompleteProfileStep1;


