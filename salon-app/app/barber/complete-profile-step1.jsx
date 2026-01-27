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
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const CompleteProfileStep1 = () => {
    const router = useRouter();

    // Form state
    const [profileImage, setProfileImage] = useState(null);
    const [fullName, setFullName] = useState('');
    const [bio, setBio] = useState('');
    const [experience, setExperience] = useState('');
    const [showExperienceDropdown, setShowExperienceDropdown] = useState(false);

    // Available days state
    const [selectedDays, setSelectedDays] = useState([]);

    // Time selection state
    const [startTime, setStartTime] = useState('09:00 AM');
    const [endTime, setEndTime] = useState('05:00 PM');

    const experienceOptions = [
        '1 Year',
        '2 Years',
        '3 Years',
        '4 Years',
        '5 Years',
        '6 Years',
        '7 Years',
        '8 Years',
        '9 Years',
        '10+ Years',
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
        }
    };

    const toggleDay = (day) => {
        if (selectedDays.includes(day)) {
            setSelectedDays(selectedDays.filter(d => d !== day));
        } else {
            setSelectedDays([...selectedDays, day]);
        }
    };

    const formatTime = (time) => {
        return time;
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

                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Complete Your Profile</Text>

                {/* Section 1: Profile Information */}
                <View style={styles.section}>
                    <TouchableOpacity style={styles.profileImageContainer} onPress={pickImage}>
                        {profileImage ? (
                            <Image source={{ uri: profileImage }} style={styles.profileImage} />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="camera-outline" size={40} color="#C0C0C0" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.uploadText}>Upload Profile Picture</Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Your Full Name"
                            placeholderTextColor="#999"
                            style={styles.input}
                            value={fullName}
                            onChangeText={setFullName}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Enter Your Bio"
                            placeholderTextColor="#999"
                            style={[styles.input, styles.bioInput]}
                            value={bio}
                            onChangeText={setBio}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.inputContainer}
                        onPress={() => setShowExperienceDropdown(!showExperienceDropdown)}
                    >
                        <Text style={[styles.input, experience ? styles.selectedText : styles.placeholderText]}>
                            {experience || 'Enter Your Experience (+1 Year)'}
                        </Text>
                        <Ionicons name="chevron-down" size={20} color="#999" style={styles.dropdownIcon} />
                    </TouchableOpacity>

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
                                    selectedDays.includes(day) && styles.dayButtonSelected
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

                {/* Section 3: Select Your Time */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Select Your Time</Text>
                    <View style={styles.timePickersRow}>
                        <View style={styles.timePickerButton}>
                            <Text style={styles.timePickerLabel}>Start Time</Text>
                            <View style={styles.timePickerValue}>
                                <TextInput
                                    style={styles.timePickerText}
                                    value={startTime}
                                    onChangeText={setStartTime}
                                    placeholder="09:00 AM"
                                />
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </View>

                        <View style={styles.timePickerButton}>
                            <Text style={styles.timePickerLabel}>End Time</Text>
                            <View style={styles.timePickerValue}>
                                <TextInput
                                    style={styles.timePickerText}
                                    value={endTime}
                                    onChangeText={setEndTime}
                                    placeholder="05:00 PM"
                                />
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>



            {/* Footer with Next Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.nextButton}
                    onPress={() => {
                        router.push('/barber/complete-profile-step2');
                    }}
                >
                    <Text style={styles.nextButtonText}>Next</Text>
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
        marginBottom: 15,
        backgroundColor: colors.white,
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
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalBlur: {
        flex: 1,
    },
    timePickerModal: {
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


