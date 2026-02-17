import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import authService from '../../src/services/auth';
import { useAuth } from '../../src/hooks/useAuth';
import CustomAlert from '../../src/components/common/CustomAlert';

const OTPVerification = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { checkAuth, user } = useAuth();
    const role = params.role || 'customer';
    const type = params.type || 'forgot-password';
    const email = params.email || '';

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [status, setStatus] = useState('default'); // 'default', 'error', 'success'
    const [focusedIndex, setFocusedIndex] = useState(0);

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({
        title: '',
        message: '',
        type: 'info',
        onAction: null
    });

    const inputRefs = useRef([]);
    const shakeAnim = useRef(new Animated.Value(0)).current;

    const showAlert = (title, message, type = 'info', onAction = null) => {
        setAlertConfig({ title, message, type, onAction });
        setAlertVisible(true);
    };

    const triggerShake = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
        ]).start();
    };

    useEffect(() => {
        if (user?.isVerified) {
            router.replace('/home');
        }
    }, [user?.isVerified]);

    useEffect(() => {
        setTimeout(() => {
            if (inputRefs.current[0]) {
                inputRefs.current[0].focus();
            }
        }, 500);
    }, []);

    const handleVerify = async (code) => {
        setLoading(true);
        setStatus('default');
        try {
            await authService.verifyOtp(email, code);
            setStatus('success');

            // Short delay to show success state before alert
            setTimeout(() => {
                showAlert(
                    'Success',
                    'Verification successful! Welcome abroad.',
                    'success',
                    async () => {
                        await checkAuth();
                        if (type === 'signup') {
                            if (role === 'barber') {
                                router.replace('/barber/complete-profile-step1');
                            } else {
                                router.replace('/home');
                            }
                        } else {
                            router.push('/auth/reset-password');
                        }
                    }
                );
            }, 500);
        } catch (error) {
            console.error('Verification failed:', error);
            setStatus('error');
            triggerShake();
            const errorMessage = error?.response?.data?.message || 'Invalid or expired OTP';
            // We don't necessarily need an alert for wrong OTP if we have visual feedback,
            // but let's keep it for accessibility/clarity unless it's too intrusive.
            // For Telegram feel, we just shake and turn red.
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (text, index) => {
        // Handle pasting (Telegram style)
        if (text.length > 1) {
            const pastedData = text.slice(0, 6).split('');
            const newOtp = [...otp];
            pastedData.forEach((char, i) => {
                if (index + i < 6) newOtp[index + i] = char;
            });
            setOtp(newOtp);

            const nextIndex = Math.min(index + pastedData.length, 5);
            if (inputRefs.current[nextIndex]) {
                inputRefs.current[nextIndex].focus();
            }

            // Auto-submit if full
            if (newOtp.join('').length === 6) {
                handleVerify(newOtp.join(''));
            }
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);
        setStatus('default');

        if (text.length === 1 && index < 5) {
            inputRefs.current[index + 1].focus();
        }

        // Auto-submit on last digit
        if (newOtp.join('').length === 6 && text.length === 1) {
            handleVerify(newOtp.join(''));
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace') {
            if (otp[index] === '' && index > 0) {
                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
                inputRefs.current[index - 1].focus();
                setStatus('default');
            } else if (otp[index] !== '') {
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
                setStatus('default');
            }
        }
    };

    const handleSendOtp = async () => {
        setResending(true);
        try {
            await authService.sendOtp(email);
            setOtpSent(true);
            showAlert('Success', otpSent ? 'OTP resent successfully!' : 'OTP sent successfully!', 'success');
        } catch (error) {
            console.error('Send OTP failed:', error);
            showAlert('Error', 'Failed to send code. Please try again.', 'error');
        } finally {
            setResending(false);
        }
    };

    const getBoxStyle = (index) => {
        let borderColor = '#0000004D';
        if (status === 'error') borderColor = '#FF3B30';
        else if (status === 'success') borderColor = '#34C759';
        else if (focusedIndex === index) borderColor = '#235AFF';

        return [
            styles.otpInput,
            { borderColor }
        ];
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>Logo Here</Text>
                    </View>

                    <Text style={styles.title}>Verify Your Email</Text>
                    <Text style={styles.subtitle}>
                        {otpSent
                            ? `OTP has been sent to ${email}`
                            : "Click 'Send OTP' to receive your verification code"}
                    </Text>

                    <Animated.View
                        style={[
                            styles.otpContainer,
                            { transform: [{ translateX: shakeAnim }] }
                        ]}
                    >
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => (inputRefs.current[index] = ref)}
                                style={getBoxStyle(index)}
                                keyboardType="number-pad"
                                maxLength={6} // Set higher for paste handling in single field
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                onFocus={() => setFocusedIndex(index)}
                                selectTextOnFocus={true}
                                placeholderTextColor="#00000080"
                                caretHidden={true}
                            />
                        ))}
                    </Animated.View>

                    <View style={{ flex: 1 }} />

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity
                            style={[styles.continueButton, (loading || otp.join('').length < 6) && { opacity: 0.7 }]}
                            onPress={() => handleVerify(otp.join(''))}
                            disabled={loading || otp.join('').length < 6}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.buttonText}>Continue</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.resendButton}
                            onPress={handleSendOtp}
                            disabled={resending}
                        >
                            {resending ? (
                                <ActivityIndicator color="#235AFF" />
                            ) : (
                                <Text style={styles.resendText}>
                                    {otpSent ? "Resend" : "Send OTP"}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView >
            </KeyboardAvoidingView >

            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => {
                    setAlertVisible(false);
                    if (alertConfig.onAction) {
                        alertConfig.onAction();
                    }
                }}
            />
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
        paddingHorizontal: 20,
    },
    logoContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 70
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Bold',
    },
    subtitle: {
        fontSize: 12,
        color: colors.black,
        marginBottom: 20,
        fontFamily: 'SF-Pro-Display-Regular',
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    otpInput: {
        width: 50,
        height: 44,
        borderWidth: 1.5,
        borderRadius: 12,
        textAlign: 'center',
        fontSize: 18,
        backgroundColor: '#F9F9F9',
        fontFamily: 'SF-Pro-Display-Medium',
        color: colors.black,
    },
    bottomContainer: {
        marginBottom: 20,
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    resendButton: {
        alignItems: 'center',
        marginBottom: 20,
    },
    resendText: {
        color: '#235AFF',
        fontWeight: 'bold',
        fontSize: 14,
        fontFamily: 'SF-Pro-Display-Medium',
    },
});

export default OTPVerification;


