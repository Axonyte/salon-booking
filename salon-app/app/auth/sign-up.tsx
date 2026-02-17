import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import CustomAlert from '../../src/components/common/CustomAlert';
import { useAuth } from '../../src/hooks/useAuth';

const SignUp: React.FC = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = (params.role as string) || 'customer';
    const { register } = useAuth();

    const [firstName, setFirstName] = useState<string>('');
    const [lastName, setLastName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');

    const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);
    const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState<boolean>(true);
    const [agree, setAgree] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Custom Alert State
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState<{
        title: string;
        message: string;
        type: 'success' | 'error' | 'info';
        onAction?: () => void;
    }>({
        title: '',
        message: '',
        type: 'info'
    });

    const showAlert = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info', onAction?: () => void) => {
        setAlertConfig({ title, message, type, onAction });
        setAlertVisible(true);
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!firstName.trim()) newErrors.firstName = 'First name is required';
        if (!lastName.trim()) newErrors.lastName = 'Last name is required';

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!emailRegex.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        const phoneRegex = /^\d{10,15}$/;
        if (!phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
            newErrors.phone = 'Please enter a valid phone number (10-15 digits)';
        }

        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
        if (!password) {
            newErrors.password = 'Password is required';
        } else if (!passwordRegex.test(password)) {
            newErrors.password = 'Must be at least 8 characters with 1 letter and 1 number';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (!agree) {
            newErrors.agree = 'You must agree to the terms';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            const registrationData = {
                name: `${firstName} ${lastName}`,
                email: email.toLowerCase().trim(),
                phone: phone.trim(),
                password: password,
            };

            console.log("Starting registration for:", registrationData.email);
            await register(registrationData);
            console.log("Registration successful - AuthProvider will handle redirection");

            // We can show a quick success message, but AuthProvider will likely
            // redirect almost immediately once the token query invalidates.
            // If it's too fast, we might not need an alert here, but let's keep it for feedback.
            showAlert(
                'Success',
                'Registration successful! Proceed to verify your account.',
                'success',
                () => {
                    router.push({
                        pathname: '/auth/otp-verification' as any,
                        params: {
                            role,
                            type: 'signup',
                            email: email.toLowerCase().trim()
                        }
                    });
                }
            );
        } catch (error: any) {
            console.error('Registration error:', error);

            let errorMessage = 'Something went wrong. Please try again.';
            let errorTitle = 'Registration Failed';
            const newFieldErrors: Record<string, string> = {};

            if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                errorMessage = 'The request timed out. Please check your internet connection or try again later.';
                errorTitle = 'Connection Timeout';
                showAlert(errorTitle, errorMessage, 'error');
            } else if (!error.response) {
                errorMessage = 'Cannot connect to the server. Please check your internet connection.';
                errorTitle = 'Network Error';
                showAlert(errorTitle, errorMessage, 'error');
            } else {
                const backendMessage = error?.response?.data?.message;
                const status = error?.response?.status;

                if (backendMessage) {
                    const msg = Array.isArray(backendMessage) ? backendMessage[0] : backendMessage;

                    // Map specific backend errors to fields
                    if (msg.toLowerCase().includes('email already registered')) {
                        newFieldErrors.email = 'This email is already registered';
                    } else if (msg.toLowerCase().includes('email')) {
                        newFieldErrors.email = msg;
                    } else if (msg.toLowerCase().includes('phone')) {
                        newFieldErrors.phone = msg;
                    } else {
                        // General backend error
                        showAlert(errorTitle, msg, 'error');
                    }
                } else if (status === 400) {
                    showAlert('Registration Failed', 'Invalid registration data. Please check your inputs.', 'error');
                } else {
                    showAlert(errorTitle, errorMessage, 'error');
                }
            }

            if (Object.keys(newFieldErrors).length > 0) {
                setErrors(prev => ({ ...prev, ...newFieldErrors }));
            }
        } finally {
            setLoading(false);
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

                    <View style={styles.formContainer}>
                        <Text style={styles.title}>Sign Up</Text>

                        <View style={[styles.inputContainer, errors.firstName && styles.inputError]}>
                            <TextInput
                                placeholder="First Name"
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                value={firstName}
                                onChangeText={(text) => {
                                    setFirstName(text);
                                    if (errors.firstName) setErrors(prev => ({ ...prev, firstName: '' }));
                                }}
                            />
                        </View>
                        {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}

                        <View style={[styles.inputContainer, errors.lastName && styles.inputError]}>
                            <TextInput
                                placeholder="Last Name"
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                value={lastName}
                                onChangeText={(text) => {
                                    setLastName(text);
                                    if (errors.lastName) setErrors(prev => ({ ...prev, lastName: '' }));
                                }}
                            />
                        </View>
                        {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}

                        <View style={[styles.inputContainer, errors.email && styles.inputError]}>
                            <TextInput
                                placeholder="Email"
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                                }}
                            />
                        </View>
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

                        <View style={[styles.inputContainer, errors.phone && styles.inputError]}>
                            <TextInput
                                placeholder="Phone Number"
                                keyboardType="phone-pad"
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                value={phone}
                                onChangeText={(text) => {
                                    setPhone(text);
                                    if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                                }}
                            />
                        </View>
                        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

                        <View style={[styles.inputContainer, errors.password && styles.inputError]}>
                            <TextInput
                                placeholder="Enter Your Password"
                                secureTextEntry={secureTextEntry}
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                value={password}
                                onChangeText={(text) => {
                                    setPassword(text);
                                    if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                                }}
                            />
                            <TouchableOpacity
                                onPress={() => setSecureTextEntry(!secureTextEntry)}
                                style={styles.eyeIcon}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name={secureTextEntry ? "eye-off-outline" : "eye-outline"} size={22} color={colors.black} />
                            </TouchableOpacity>
                        </View>
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

                        <View style={[styles.inputContainer, errors.confirmPassword && styles.inputError]}>
                            <TextInput
                                placeholder="Confirm Password"
                                secureTextEntry={confirmSecureTextEntry}
                                style={styles.input}
                                placeholderTextColor="#00000080"
                                value={confirmPassword}
                                onChangeText={(text) => {
                                    setConfirmPassword(text);
                                    if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
                                }}
                            />
                            <TouchableOpacity
                                onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)}
                                style={styles.eyeIcon}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name={confirmSecureTextEntry ? "eye-off-outline" : "eye-outline"} size={22} color={colors.black} />
                            </TouchableOpacity>
                        </View>
                        {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}

                        <View style={styles.checkboxContainer}>
                            <TouchableOpacity
                                onPress={() => {
                                    setAgree(!agree);
                                    if (errors.agree) setErrors(prev => ({ ...prev, agree: '' }));
                                }}
                                style={[styles.checkbox, agree && styles.checkedCheckbox, errors.agree && { borderColor: 'red' }]}
                            >
                                {agree && <Ionicons name="checkmark" size={16} color={colors.white} />}
                            </TouchableOpacity>
                            <Text style={styles.checkboxText}>
                                By signing up, you agree to our Privacy Policy and Terms of use
                            </Text>
                        </View>
                        {errors.agree && <Text style={[styles.errorText, { marginTop: -15, marginBottom: 15 }]}>{errors.agree}</Text>}
                    </View>

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity
                            style={[styles.registerButton, loading && { opacity: 0.7 }]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.buttonText}>Register</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already Have an Account? </Text>
                            <TouchableOpacity onPress={() => router.push('/auth/login' as any)}>
                                <Text style={styles.loginText}>Login</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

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
        marginBottom: 70,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 23,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Bold',
    },
    inputContainer: {
        marginBottom: 10, // Slightly reduced to accommodate error text
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    inputError: {
        borderColor: 'red',
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginBottom: 10,
        marginLeft: 5,
        fontFamily: 'SF-Pro-Display-Regular',
    },
    input: {
        flex: 1,
        paddingVertical: 17,
        fontSize: 14,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Medium',
    },
    eyeIcon: {
        marginLeft: 10,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center', // Align check box with first line of text
        marginTop: 5,
        marginBottom: 20,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: colors.black,
        borderRadius: 4,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2, // Minor alignment adjustment
    },
    checkedCheckbox: {
        backgroundColor: '#235AFF',
        borderColor: '#235AFF',
    },
    checkboxText: {
        fontSize: 12,
        color: colors.black,
        flex: 1,
        fontFamily: 'SF-Pro-Display-Regular',
    },
    registerButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 20,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 20,
    },
    footerText: {
        color: colors.black,
    },
    formContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    bottomContainer: {
        marginBottom: 20,
    },
    loginText: {
        color: colors.black,
        fontWeight: 'bold',
    },
});

export default SignUp;
