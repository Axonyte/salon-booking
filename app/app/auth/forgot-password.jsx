import { useRouter } from 'expo-router';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const ForgotPassword = () => {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.logoContainer}>
                <Text style={styles.logoText}>Logo Here</Text>
            </View>

            <Text style={styles.title}>Forget Password</Text>

            <View style={styles.inputContainer}>
                <TextInput placeholder="Phone Number" keyboardType="phone-pad" style={styles.input} />
            </View>


            <View style={{ flex: 1 }} />

            <TouchableOpacity style={styles.continueButton} onPress={() => router.push('/auth/otp-verification')}>
                <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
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
        marginVertical: 40,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#235AFF',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        color: colors.black,
        textAlign: 'left',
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
});

export default ForgotPassword;
