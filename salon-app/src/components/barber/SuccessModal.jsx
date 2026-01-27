import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const SuccessModal = ({ visible, title, message, onBack }) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onBack}
        >
            <View style={styles.successModalOverlay}>
                <BlurView intensity={50} style={styles.blurBackground}>
                    <View style={styles.blurTouchable} />
                </BlurView>
                <View style={styles.successModalContent}>
                    <View style={styles.checkmarkCircle}>
                        <Ionicons name="checkmark" size={40} color={colors.white} />
                    </View>
                    <Text style={styles.successTitle}>{title}</Text>
                    <Text style={styles.successMessage}>{message}</Text>
                    <TouchableOpacity
                        style={styles.backToHomeButton}
                        onPress={onBack}
                    >
                        <Text style={styles.backToHomeButtonText}>Back to Home</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    successModalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    blurBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    blurTouchable: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    successModalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 30,
        marginHorizontal: 40,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    checkmarkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_700Bold',
    },
    successMessage: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginBottom: 25,
        fontFamily: 'Inter_400Regular',
        lineHeight: 20,
    },
    backToHomeButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 40,
        width: '100%',
        alignItems: 'center',
    },
    backToHomeButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default SuccessModal;
