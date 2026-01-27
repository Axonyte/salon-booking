import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const RoleSelection = () => {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <ImageBackground
                source={require('../../assets/images/login-bg.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
            />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.buttonContainer}>
                    <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.5)', colors.white]}
                        locations={[0, 0.3, 0.7]}
                        style={styles.gradientTop}
                    />
                    <TouchableOpacity
                        style={styles.customerRegisterButton}
                        onPress={() => router.push({ pathname: '/auth/language-selection', params: { role: 'customer', action: 'register' } })}
                    >
                        <Text style={styles.buttonText}>Customer Register</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.customerLoginButton}
                        onPress={() => router.push({ pathname: '/auth/login', params: { role: 'customer' } })}
                    >
                        <Text style={styles.buttonText}>Customer Login</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.employeeLoginButton}
                        onPress={() => router.push({ pathname: '/auth/login', params: { role: 'barber' } })}
                    >
                        <Text style={styles.buttonText}>Employee Login</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
    },

    safeArea: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    gradientTop: {
        position: 'absolute',
        top: -70,
        left: 0,
        right: 0,
        height: 100,
    },
    buttonContainer: {
        position: 'relative',
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingBottom: 40,
        paddingTop: 20,
        gap: 7,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    customerRegisterButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
    },
    customerLoginButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
    },
    employeeLoginButton: {
        backgroundColor: '#8F8F8F',
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default RoleSelection;


