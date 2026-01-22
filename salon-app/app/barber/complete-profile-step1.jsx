import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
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
    const [startTime, setStartTime] = useState(new Date());
    const [endTime, setEndTime] = useState(new Date());
    const [showStartTimePicker, setShowStartTimePicker] = useState(false);
    const [showEndTimePicker, setShowEndTimePicker] = useState(false);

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

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleStartTimeChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShowStartTimePicker(false);
        }
        if (selectedDate) {
            setStartTime(selectedDate);
        }
    };

    const handleEndTimeChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShowEndTimePicker(false);
        }
        if (selectedDate) {
            setEndTime(selectedDate);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <View style={styles.stepIndicatorContainer}>
                    <View style={[styles.stepBar, styles.stepBarActive]} />
                    <View style={styles.stepBar} />
                    <View style={styles.stepBar} />
                </View>
                <Text style={styles.stepText}>Step 1 Of 3</Text>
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
                        <TouchableOpacity
                            style={styles.timePickerButton}
                            onPress={() => {
                                console.log('Start time picker pressed');
                                setShowStartTimePicker(true);
                            }}
                        >
                            <Text style={styles.timePickerLabel}>Start Time</Text>
                            <View style={styles.timePickerValue}>
                                <Text style={styles.timePickerText}>{formatTime(startTime)}</Text>
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.timePickerButton}
                            onPress={() => {
                                console.log('End time picker pressed');
                                setShowEndTimePicker(true);
                            }}
                        >
                            <Text style={styles.timePickerLabel}>End Time</Text>
                            <View style={styles.timePickerValue}>
                                <Text style={styles.timePickerText}>{formatTime(endTime)}</Text>
                                <Ionicons name="time-outline" size={20} color="#999" />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Time Pickers - Outside ScrollView */}
            {Platform.OS === 'web' ? (
                <>
                    {/* Web Time Picker Modal for Start Time */}
                    {showStartTimePicker && (
                        <Modal transparent animationType="fade">
                            <View style={styles.modalOverlay}>
                                <TouchableOpacity
                                    style={styles.modalBlur}
                                    activeOpacity={1}
                                    onPress={() => setShowStartTimePicker(false)}
                                />
                                <View style={styles.timePickerModal}>
                                    <View style={styles.timePickerHeader}>
                                        <Text style={styles.timePickerTitle}>Select Start Time</Text>
                                        <TouchableOpacity onPress={() => setShowStartTimePicker(false)}>
                                            <Text style={styles.timePickerDone}>Done</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={styles.webTimePickerContainer}>
                                        <input
                                            type="time"
                                            value={startTime.toTimeString().slice(0, 5)}
                                            onChange={(e) => {
                                                const [hours, minutes] = e.target.value.split(':');
                                                const newTime = new Date();
                                                newTime.setHours(parseInt(hours), parseInt(minutes));
                                                setStartTime(newTime);
                                            }}
                                            style={{
                                                fontSize: 18,
                                                padding: 15,
                                                border: '1px solid #E0E0E0',
                                                borderRadius: 8,
                                                width: '100%',
                                            }}
                                        />
                                    </View>
                                </View>
                            </View>
                        </Modal>
                    )}

                    {/* Web Time Picker Modal for End Time */}
                    {showEndTimePicker && (
                        <Modal transparent animationType="fade">
                            <View style={styles.modalOverlay}>
                                <TouchableOpacity
                                    style={styles.modalBlur}
                                    activeOpacity={1}
                                    onPress={() => setShowEndTimePicker(false)}
                                />
                                <View style={styles.timePickerModal}>
                                    <View style={styles.timePickerHeader}>
                                        <Text style={styles.timePickerTitle}>Select End Time</Text>
                                        <TouchableOpacity onPress={() => setShowEndTimePicker(false)}>
                                            <Text style={styles.timePickerDone}>Done</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={styles.webTimePickerContainer}>
                                        <input
                                            type="time"
                                            value={endTime.toTimeString().slice(0, 5)}
                                            onChange={(e) => {
                                                const [hours, minutes] = e.target.value.split(':');
                                                const newTime = new Date();
                                                newTime.setHours(parseInt(hours), parseInt(minutes));
                                                setEndTime(newTime);
                                            }}
                                            style={{
                                                fontSize: 18,
                                                padding: 15,
                                                border: '1px solid #E0E0E0',
                                                borderRadius: 8,
                                                width: '100%',
                                            }}
                                        />
                                    </View>
                                </View>
                            </View>
                        </Modal>
                    )}
                </>
            ) : (
                <>
                    {/* iOS Time Pickers */}
                    {showStartTimePicker && Platform.OS === 'ios' && (
                        <Modal transparent animationType="slide">
                            <View style={styles.modalOverlay}>
                                <TouchableOpacity
                                    style={styles.modalBlur}
                                    activeOpacity={1}
                                    onPress={() => setShowStartTimePicker(false)}
                                />
                                <View style={styles.timePickerModal}>
                                    <View style={styles.timePickerHeader}>
                                        <TouchableOpacity onPress={() => setShowStartTimePicker(false)}>
                                            <Text style={styles.timePickerDone}>Done</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <DateTimePicker
                                        value={startTime}
                                        mode="time"
                                        display="spinner"
                                        onChange={handleStartTimeChange}
                                        style={styles.timePicker}
                                    />
                                </View>
                            </View>
                        </Modal>
                    )}

                    {/* Android Time Picker for Start Time */}
                    {showStartTimePicker && Platform.OS === 'android' && (
                        <DateTimePicker
                            value={startTime}
                            mode="time"
                            display="default"
                            onChange={handleStartTimeChange}
                        />
                    )}

                    {/* iOS Time Picker for End Time */}
                    {showEndTimePicker && Platform.OS === 'ios' && (
                        <Modal transparent animationType="slide">
                            <View style={styles.modalOverlay}>
                                <TouchableOpacity
                                    style={styles.modalBlur}
                                    activeOpacity={1}
                                    onPress={() => setShowEndTimePicker(false)}
                                />
                                <View style={styles.timePickerModal}>
                                    <View style={styles.timePickerHeader}>
                                        <TouchableOpacity onPress={() => setShowEndTimePicker(false)}>
                                            <Text style={styles.timePickerDone}>Done</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <DateTimePicker
                                        value={endTime}
                                        mode="time"
                                        display="spinner"
                                        onChange={handleEndTimeChange}
                                        style={styles.timePicker}
                                    />
                                </View>
                            </View>
                        </Modal>
                    )}

                    {/* Android Time Picker for End Time */}
                    {showEndTimePicker && Platform.OS === 'android' && (
                        <DateTimePicker
                            value={endTime}
                            mode="time"
                            display="default"
                            onChange={handleEndTimeChange}
                        />
                    )}
                </>
            )}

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
        marginBottom: 15,
    },
    stepIndicatorContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    stepBar: {
        flex: 1,
        height: 4,
        backgroundColor: '#E0E0E0',
        borderRadius: 2,
    },
    stepBarActive: {
        backgroundColor: '#235AFF',
    },
    stepText: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
        fontFamily: 'Inter_400Regular',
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
        borderRadius: 12,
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
        borderRadius: 25,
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


