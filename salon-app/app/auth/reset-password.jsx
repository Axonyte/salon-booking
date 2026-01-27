import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const ResetPassword = () => {
    const router = useRouter();
    const [secureTextEntry, setSecureTextEntry] = useState(true);
    const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState(true);

    const handleContinue = () => {
        // Handle password reset logic here
        router.replace('/auth/login');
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

                    <Text style={styles.title}>Reset Password</Text>

                    <View style={styles.formContainer}>
                        <View style={styles.inputContainer}>
                            <TextInput
                                placeholder="New Password"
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
                    </View>

                    <View style={{ flex: 1 }} />

                    <View style={styles.bottomContainer}>
                        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                            <Text style={styles.buttonText}>Continue</Text>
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
        fontSize: 32,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Montserrat_700Bold',
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 23,
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Bold',
    },
    formContainer: {
        gap: 15,
    },
    inputContainer: {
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
    bottomContainer: {
        marginBottom: 40,
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    buttonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default ResetPassword;
