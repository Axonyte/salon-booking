import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const Login = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = params.role || 'customer'; // Get role from params, default to customer

    const [secureTextEntry, setSecureTextEntry] = useState(true);
    const [rememberMe, setRememberMe] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => router.canGoBack() && router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color={colors.black} />
                    </TouchableOpacity>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>Logo Here</Text>
                    </View>
                    <View style={{ width: 24 }} />
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.title}>Login</Text>

                    <View style={styles.inputContainer}>
                        <TextInput placeholder="Email Address" style={styles.input} keyboardType="email-address" />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Enter Your Password"
                            secureTextEntry={secureTextEntry}
                            style={styles.input}
                        />
                        <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)} style={styles.eyeIcon}>
                            <Ionicons name={secureTextEntry ? "eye-off-outline" : "eye-outline"} size={20} color={colors.black} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.optionsRow}>
                        <View style={styles.rememberContainer}>
                            <TouchableOpacity onPress={() => setRememberMe(!rememberMe)} style={[styles.checkbox, rememberMe && styles.checkedCheckbox]}>
                                {rememberMe && <Ionicons name="checkmark" size={16} color={colors.white} />}
                            </TouchableOpacity>
                            <Text style={styles.checkboxText}>Remember Me</Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
                            <Text style={styles.forgotText}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.dividerContainer}>
                        <Text style={styles.orText}>Or</Text>
                    </View>

                    <TouchableOpacity style={styles.socialButtonBlack}>
                        <Ionicons name="logo-apple" size={20} color={colors.white} style={styles.socialIcon} />
                        <Text style={styles.socialButtonTextWhite}>Continue with Apple</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.socialButtonGray}>
                        <Ionicons name="logo-google" size={20} color="#EA4335" style={styles.socialIcon} />
                        <Text style={styles.socialButtonTextBlack}>Continue with Google</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomContainer}>
                    <TouchableOpacity style={styles.loginButton} onPress={() => {
                        // Redirect based on role
                        // In a real app, you'd check if barber has completed profile from backend
                        // For now, redirect barbers to profile completion
                        if (role === 'barber') {
                            router.replace('/barber/complete-profile-step1');
                        } else {
                            router.replace('/home');
                        }
                    }}>
                        <Text style={styles.buttonText}>Login</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Not a Customer yet? </Text>
                        <TouchableOpacity onPress={() => router.push('/auth/sign-up')}>
                            <Text style={styles.signUpText}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
        padding: 20,
    },
    logoContainer: {
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 40,
    },
    backButton: {
        padding: 5,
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
        paddingVertical: 15,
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
        justifyContent: 'center',
    },
    bottomContainer: {
        marginBottom: 20,
    },
});

export default Login;


