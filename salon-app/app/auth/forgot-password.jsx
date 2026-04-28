import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const ForgotPassword = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = params.role || 'customer'; // Get role from params

    const [email, setEmail] = useState('');

    const handleContinue = () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }

        if (role === 'barber') {
            // For barbers, generate a password reset request
            Alert.alert(
                'Request Submitted',
                'Your password reset request has been submitted. An admin will review and process your request shortly.',
                [
                    {
                        text: 'OK',
                        onPress: () => router.back()
                    }
                ]
            );
            // TODO: Send request to backend
        } else {
            // For customers, proceed to OTP verification
            router.push({ pathname: '/auth/otp-verification', params: { role, type: 'forgot-password', email: email.toLowerCase().trim() } });
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.logoContainer}>
                <Text style={styles.logoText}>Logo Here</Text>
            </View>

            <Text style={styles.title}>Forgot Password</Text>
            <Text style={styles.subtitle}>
                {role === 'barber'
                    ? 'Enter your email address to request a password reset. An admin will review your request.'
                    : 'Enter your email address to receive a verification code.'
                }
            </Text>

            <View style={styles.inputContainer}>
                <TextInput
                    placeholder="Email Address"
                    keyboardType="email-address"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                />
            </View>


            <View style={{ flex: 1 }} />

            <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                <Text style={styles.buttonText}>{role === 'barber' ? 'Submit Request' : 'Continue'}</Text>
            </TouchableOpacity>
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
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        color: colors.black,
        textAlign: 'left',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 20,
        lineHeight: 20,
        fontFamily: 'SF-Pro-Display-Regular',
    },
    inputContainer: {
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 14,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Medium',
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 40,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'SF-Pro-Display-Bold',
    },
});

export default ForgotPassword;


