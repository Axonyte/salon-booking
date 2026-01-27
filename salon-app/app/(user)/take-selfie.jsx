import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const TakeSelfie = () => {
    const router = useRouter();
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState('front');

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.permissionContainer}>
                    <Text style={styles.permissionText}>We need your permission to show the camera</Text>
                    <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
                        <Text style={styles.permissionButtonText}>Grant Permission</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                    <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Take A Selfie</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.cameraContainer}>
                    <CameraView style={styles.camera} facing={facing} />
                </View>

                <Text style={styles.instructionText}>
                    Please Make Sure your face is in the frame and clearly visible
                </Text>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.shutterButton}
                    onPress={() => router.back()}
                >
                    <View style={styles.shutterInner} />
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        justifyContent: 'center',
        position: 'relative',
    },
    backButtonContainer: {
        position: 'absolute',
        left: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backText: {
        fontSize: 14,
        color: colors.black,
        marginLeft: 4,
        fontFamily: 'Inter_400Regular',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 30,
    },
    cameraContainer: {
        width: '85%',
        aspectRatio: 1,
        borderRadius: 30,
        overflow: 'hidden',
        backgroundColor: '#F5F5F5',
        marginBottom: 40,
    },
    camera: {
        flex: 1,
    },
    instructionText: {
        fontSize: 14,
        color: colors.black,
        textAlign: 'center',
        width: '60%',
        lineHeight: 20,
        fontFamily: 'Inter_400Regular',
    },
    footer: {
        paddingBottom: 40,
        alignItems: 'center',
    },
    shutterButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: colors.black,
        justifyContent: 'center',
        alignItems: 'center',
    },
    shutterInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.black,
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    permissionText: {
        textAlign: 'center',
        marginBottom: 20,
        fontSize: 16,
    },
    permissionButton: {
        backgroundColor: '#235AFF',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
    },
    permissionButtonText: {
        color: colors.white,
        fontWeight: 'bold',
    }
});

export default TakeSelfie;
