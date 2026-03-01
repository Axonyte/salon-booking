import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import PrimaryButton from '../../src/components/common/PrimaryButton';

const OnboardingCompletion = () => {
    const router = useRouter();

    const handleGoToDashboard = () => {
        router.replace('/barber/dashboard');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.checkmarkCircle}>
                    <Ionicons name="checkmark" size={60} color={colors.white} />
                </View>
                <Text style={styles.title}>Congratulations!</Text>
                <Text style={styles.text}>Your profile is now complete. Welcome to the team!</Text>
            </View>

            <View style={styles.footer}>
                <PrimaryButton
                    title="Go to Dashboard"
                    onPress={handleGoToDashboard}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    checkmarkCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.blue || '#235AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
        shadowColor: colors.blue || '#235AFF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 8,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
        marginBottom: 16,
        textAlign: 'center',
    },
    text: {
        fontSize: 16,
        color: '#8F8F8F',
        fontFamily: 'Inter_400Regular',
        textAlign: 'center',
        lineHeight: 24,
    },
    footer: {
        padding: 20,
        paddingBottom: 40,
    },
});

export default OnboardingCompletion;
