import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const SignUp: React.FC = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = (params.role as string) || 'customer';

    const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);
    const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState<boolean>(true);
    const [agree, setAgree] = useState<boolean>(false);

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

                        <View style={styles.inputContainer}>
                            <TextInput placeholder="First Name" style={styles.input} placeholderTextColor="#00000080" />
                        </View>
                        <View style={styles.inputContainer}>
                            <TextInput placeholder="Last Name" style={styles.input} placeholderTextColor="#00000080" />
                        </View>
                        <View style={styles.inputContainer}>
                            <TextInput placeholder="Phone Number" keyboardType="phone-pad" style={styles.input} placeholderTextColor="#00000080" />
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                placeholder="Enter Your Password"
                                secureTextEntry={secureTextEntry}
                                style={styles.input}
                                placeholderTextColor="#00000080"
                            />
                            <TouchableOpacity
                                onPress={() => setSecureTextEntry(!secureTextEntry)}
                                style={styles.eyeIcon}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name={secureTextEntry ? "eye-off-outline" : "eye-outline"} size={22} color={colors.black} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                placeholder="Confirm Password"
                                secureTextEntry={confirmSecureTextEntry}
                                style={styles.input}
                                placeholderTextColor="#00000080"
                            />
                            <TouchableOpacity
                                onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)}
                                style={styles.eyeIcon}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name={confirmSecureTextEntry ? "eye-off-outline" : "eye-outline"} size={22} color={colors.black} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.checkboxContainer}>
                            <TouchableOpacity onPress={() => setAgree(!agree)} style={[styles.checkbox, agree && styles.checkedCheckbox]}>
                                {agree && <Ionicons name="checkmark" size={16} color={colors.white} />}
                            </TouchableOpacity>
                            <Text style={styles.checkboxText}>
                                By signing up, you agree to our Privacy Policy and Terms of use
                            </Text>
                        </View>
                    </View>

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity
                            style={styles.registerButton}
                            onPress={() => {
                                router.push({ pathname: '/auth/otp-verification' as any, params: { role, type: 'signup' } });
                            }}
                        >
                            <Text style={styles.buttonText}>Register</Text>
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
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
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
