import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { ActivityIndicator, Alert } from 'react-native';

const Login = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = params.role || 'customer';

    const { login } = useAuth();
    const [secureTextEntry, setSecureTextEntry] = useState(true);
    const [rememberMe, setRememberMe] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleLogin = async () => {
        const newErrors = {};
        if (!email) newErrors.email = 'Email is required';
        if (!password) newErrors.password = 'Password is required';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        setErrors({});
        try {
            await login(email, password, role);
            // Redirection is handled by AuthProvider automatically
        } catch (error) {
            console.error('Login failed:', error);
            const backendMessage = error.response?.data?.message;
            const status = error.response?.status;

            if (status === 401) {
                setErrors({ general: 'Invalid email or password' });
            } else if (backendMessage) {
                setErrors({ general: Array.isArray(backendMessage) ? backendMessage[0] : backendMessage });
            } else {
                setErrors({ general: 'Something went wrong. Please try again.' });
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
                        <Text style={styles.title}>Login</Text>

                        {errors.general && (
                            <View style={styles.generalErrorContainer}>
                                <Ionicons name="alert-circle" size={18} color="#FF3B30" />
                                <Text style={styles.generalErrorText}>{errors.general}</Text>
                            </View>
                        )}

                        <View style={[styles.inputContainer, errors.email && styles.inputError]}>
                            <TextInput
                                placeholder="Email Address"
                                style={styles.input}
                                keyboardType="email-address"
                                placeholderTextColor="#00000080"
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                                    if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
                                }}
                                autoCapitalize="none"
                            />
                        </View>
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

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
                                    if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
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

                        <View style={styles.optionsRow}>
                            <View style={styles.rememberContainer}>
                                <TouchableOpacity onPress={() => setRememberMe(!rememberMe)} style={[styles.checkbox, rememberMe && styles.checkedCheckbox]}>
                                    {rememberMe && <Ionicons name="checkmark" size={16} color={colors.white} />}
                                </TouchableOpacity>
                                <Text style={styles.checkboxText}>Remember Me</Text>
                            </View>
                            <TouchableOpacity onPress={() => router.push({ pathname: '/auth/forgot-password', params: { role } })}>
                                <Text style={styles.forgotText}>Forgot Password?</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity
                            style={[styles.loginButton, loading && { opacity: 0.7 }]}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.buttonText}>Login</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Not a {role === 'barber' ? 'Barber' : 'Customer'} yet? </Text>
                            <TouchableOpacity onPress={() => router.push({ pathname: '/auth/language-selection', params: { role, action: 'register' } })}>
                                <Text style={styles.signUpText}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>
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
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    logoContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 70,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#235AFF',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: colors.black,
    },
    inputContainer: {
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    inputError: {
        borderColor: '#FF3B30',
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 12,
        marginBottom: 10,
        marginLeft: 5,
        fontFamily: 'SF-Pro-Display-Regular',
    },
    generalErrorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FF3B3010',
        padding: 10,
        borderRadius: 10,
        marginBottom: 20,
    },
    generalErrorText: {
        color: '#FF3B30',
        fontSize: 14,
        marginLeft: 8,
        fontFamily: 'SF-Pro-Display-Medium',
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
    optionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    rememberContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: colors.black,
        borderRadius: 4,
        marginRight: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkedCheckbox: {
        backgroundColor: '#235AFF',
        borderColor: '#235AFF',
    },
    checkboxText: {
        fontSize: 13,
        color: colors.black,
    },
    forgotText: {
        fontSize: 13,
        color: colors.black,
        fontWeight: '600',
    },
    dividerContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    orText: {
        color: colors.black,
        fontSize: 14,
    },
    socialButtonBlack: {
        backgroundColor: colors.black,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 15,
    },
    socialButtonGray: {
        backgroundColor: '#F5F5F5',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 25,
    },
    socialIcon: {
        marginRight: 10,
    },
    socialButtonTextWhite: {
        color: colors.white,
        fontWeight: 'bold',
        fontSize: 14,
    },
    socialButtonTextBlack: {
        color: colors.black,
        fontWeight: 'bold',
        fontSize: 14,
    },
    loginButton: {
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
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 20,
    },
    footerText: {
        color: colors.black,
    },
    signUpText: {
        color: colors.black,
        fontWeight: 'bold',
    },
    formContainer: {
        flex: 1,
    },
    bottomContainer: {
        marginBottom: 20,
    },
});

export default Login;


