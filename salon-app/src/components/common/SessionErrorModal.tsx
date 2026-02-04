import React from 'react';
import { Modal, StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

interface SessionErrorModalProps {
    visible: boolean;
    title?: string;
    message?: string;
    onAction: () => void;
}

const { width } = Dimensions.get('window');

const SessionErrorModal: React.FC<SessionErrorModalProps> = ({
    visible,
    title = 'Session Expired',
    message = 'Please login again to continue using the app. This helps keep your account secure.',
    onAction
}) => {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
        >
            <View style={styles.overlay}>
                <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
                <View style={styles.content}>
                    <View style={styles.iconContainer}>
                        <View style={styles.iconBackground}>
                            <Ionicons name="time-outline" size={32} color={colors.primary} />
                        </View>
                        <View style={styles.pulseRing} />
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={onAction}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.buttonText}>Login Again</Text>
                        <Ionicons name="arrow-forward" size={18} color={colors.white} style={styles.buttonIcon} />
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    content: {
        backgroundColor: colors.white,
        borderRadius: 28,
        padding: 32,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        marginBottom: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconBackground: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: `${colors.primary}10`, // 10% opacity
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    pulseRing: {
        position: 'absolute',
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 2,
        borderColor: `${colors.primary}20`,
        zIndex: 1,
    },
    title: {
        fontFamily: 'SF-Pro-Display-Bold',
        fontSize: 24,
        color: colors.black,
        marginBottom: 12,
        textAlign: 'center',
    },
    message: {
        fontFamily: 'SF-Pro-Display-Regular',
        fontSize: 16,
        color: colors.secondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
    },
    button: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 16,
        width: '100%',
        shadowColor: colors.primary,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    buttonText: {
        fontFamily: 'SF-Pro-Display-Medium',
        fontSize: 18,
        color: colors.white,
    },
    buttonIcon: {
        marginLeft: 8,
    },
});

export default SessionErrorModal;
