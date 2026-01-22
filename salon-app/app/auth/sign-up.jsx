import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const SignUp = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = params.role || 'customer'; // Get role from params, default to customer

    const [secureTextEntry, setSecureTextEntry] = useState(true);
    const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState(true);
    const [agree, setAgree] = useState(false);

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
                    <Text style={styles.title}>Sign Up</Text>

                    <View style={styles.inputContainer}>
                        <TextInput placeholder="First Name" style={styles.input} />
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput placeholder="Last Name" style={styles.input} />
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput placeholder="Phone Number" keyboardType="phone-pad" style={styles.input} />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Enter Your Password"
                            secureTextEntry={secureTextEntry}
                            style={styles.input}
                        />
                        <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)} style={styles.eyeIcon}>
                            <Ionicons name={secureTextEntry ? "eye-off-outline" : "eye-outline"} size={20} color={colors.gray} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Confirm Password"
                            secureTextEntry={confirmSecureTextEntry}
                            style={styles.input}
                        />
                        <TouchableOpacity onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)} style={styles.eyeIcon}>
                            <Ionicons name={confirmSecureTextEntry ? "eye-off-outline" : "eye-outline"} size={20} color={colors.gray} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.checkboxContainer}>
                        <TouchableOpacity onPress={() => setAgree(!agree)} style={[styles.checkbox, agree && styles.checkedCheckbox]}>
                            {agree && <Ionicons name="checkmark" size={16} color={colors.black} />}
                        </TouchableOpacity>
                        <Text style={styles.checkboxText}>
                            By signing up, you agree to our Privacy Policy and Terms of use
                        </Text>
                    </View>
                </View>

                <View style={styles.bottomContainer}>
                    <TouchableOpacity style={styles.registerButton} onPress={() => {
                        // Redirect based on role selected in role-selection screen
                        if (role === 'barber') {
                            router.replace('/barber/complete-profile-step1');
                        } else {
                            router.replace('/home');
                        }
                    }}>
                        <Text style={styles.buttonText}>Register</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already Have an Account? </Text>
                        <TouchableOpacity onPress={() => router.push('/auth/login')}>
                            <Text style={styles.loginText}>Login</Text>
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
        marginVertical: 20,
    },
    backButton: {
        padding: 5,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Bold',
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
        paddingVertical: 15,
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


