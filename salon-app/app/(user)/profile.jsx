import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../../src/components/common/BottomTabs';
import { colors } from '../../src/constants/colors';

const Profile = () => {
    const router = useRouter();
    const [showPhotoModal, setShowPhotoModal] = useState(false);
    const [profileImage, setProfileImage] = useState('https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2787&auto=format&fit=crop');

    const userInfo = {
        name: 'Jhon',
        surname: 'Smith',
        phone: '+ 123 456 789',
        password: '************'
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Profile Image */}
                <View style={styles.profileImageContainer}>
                    <TouchableOpacity onPress={() => setShowPhotoModal(true)}>
                        <Image
                            source={{ uri: profileImage }}
                            style={styles.profileImage}
                        />
                        <View style={styles.editIconCircle}>
                            <Ionicons name="camera-outline" size={16} color={colors.black} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Info Fields */}
                <View style={styles.fieldsContainer}>
                    {[
                        { value: userInfo.name },
                        { value: userInfo.surname },
                        { value: userInfo.phone },
                        { value: userInfo.password, isPassword: true }
                    ].map((field, index) => (
                        <View key={index} style={styles.fieldItem}>
                            <Text style={styles.fieldText}>{field.value}</Text>
                            {field.isPassword && (
                                <Ionicons name="eye-outline" size={20} color="#8F8F8F" />
                            )}
                        </View>
                    ))}
                </View>

                {/* Edit Button */}
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => router.push('/(user)/profile-setting')}
                >
                    <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
            </View>

            {/* Photo Picker Modal */}
            <Modal
                visible={showPhotoModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPhotoModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowPhotoModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.photoModal}>
                                <View style={styles.modalHandle} />
                                <Text style={styles.modalTitle}>Photo</Text>

                                <TouchableOpacity
                                    style={styles.takeSelfieButton}
                                    onPress={() => {
                                        setShowPhotoModal(false);
                                        router.push('/(user)/take-selfie');
                                    }}
                                >
                                    <Text style={styles.takeSelfieButtonText}>Take a Selfie</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.uploadButton}
                                    onPress={() => {
                                        setShowPhotoModal(false);
                                        router.push('/(user)/upload-picture');
                                    }}
                                >
                                    <Text style={styles.uploadButtonText}>Upload Picture</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <BottomTabs />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        paddingTop: 60,
        paddingHorizontal: 20,
    },
    profileImageContainer: {
        alignSelf: 'center',
        marginBottom: 50,
        position: 'relative',
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    editIconCircle: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#EAEAEA',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.white,
    },
    fieldsContainer: {
        marginBottom: 40,
    },
    fieldItem: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        paddingVertical: 18,
        paddingHorizontal: 15,
        marginBottom: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fieldText: {
        fontSize: 14,
        color: '#000000',
        fontFamily: 'Inter_400Regular',
    },
    editButton: {
        backgroundColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 18,
        alignItems: 'center',
    },
    editButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    photoModal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
    },
    modalHandle: {
        width: 50,
        height: 5,
        backgroundColor: '#E0E0E0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 30,
    },
    takeSelfieButton: {
        backgroundColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 12,
    },
    takeSelfieButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
    uploadButton: {
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 15,
        paddingVertical: 16,
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    uploadButtonText: {
        color: '#235AFF',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default Profile;


