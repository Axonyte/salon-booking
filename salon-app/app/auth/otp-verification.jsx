import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const OTPVerification = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = params.role || 'customer';
    const type = params.type || 'forgot-password';
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const inputRefs = useRef([]);

    useEffect(() => {
        // Focus first input on mount
        setTimeout(() => {
            if (inputRefs.current[0]) {
                inputRefs.current[0].focus();
            }
        }, 500);
    }, []);

    const handleChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        // Auto-focus next input if text is entered
        if (text.length === 1 && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyPress = (e, index) => {
        // Auto-focus previous input if backspace is pressed and current input is empty
        if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            inputRefs.current[index - 1].focus();
        }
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

                    <Text style={styles.title}>Verify Your Phone</Text>
                    <Text style={styles.subtitle}>Your OTP has been sent to you phone no*******903</Text>

                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => (inputRefs.current[index] = ref)}
                                style={styles.otpInput}
                                keyboardType="numeric"
                                maxLength={1}
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                placeholderTextColor="#00000080"
                            />
                        ))}
                    </View>

                    <View style={{ flex: 1 }} />

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity style={styles.continueButton} onPress={() => {
                            if (type === 'signup') {
                                if (role === 'barber') {
                                    router.replace('/barber/complete-profile-step1');
                                } else {
                                    router.replace('/home');
                                }
                            } else {
                                router.push('/auth/reset-password');
                            }
                        }}>
                            <Text style={styles.buttonText}>Continue</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.resendButton}>
                            <Text style={styles.resendText}>Resend</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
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
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        textAlign: 'center',
        fontSize: 18,
        backgroundColor: '#F9F9F9',
        fontFamily: 'SF-Pro-Display-Medium',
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


