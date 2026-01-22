import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const RoleSelection = () => {
    const router = useRouter();
    const [selectedRole, setSelectedRole] = useState('customer'); // Default to customer

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Select Your Role</Text>

                <View style={styles.cardsContainer}>
                    {/* Customer Card */}
                    <TouchableOpacity
                        style={[styles.card, selectedRole === 'customer' && styles.selectedCard]}
                        onPress={() => setSelectedRole('customer')}
                    >
                        <Image
                            source={selectedRole === 'customer'
                                ? require('../../assets/images/user-active.png')
                                : require('../../assets/images/user-inactive.png')
                            }
                            style={styles.roleImage}
                            resizeMode="contain"
                        />
                        <Text style={[styles.cardText, selectedRole === 'customer' && styles.selectedCardText]}>I Am Customer</Text>
                    </TouchableOpacity>

                    {/* Barber Card */}
                    <TouchableOpacity
                        style={[styles.card, selectedRole === 'barber' && styles.selectedCard]}
                        onPress={() => setSelectedRole('barber')}
                    >
                        <Image
                            source={selectedRole === 'barber'
                                ? require('../../assets/images/barber-active.png')
                                : require('../../assets/images/barber-inactive.png')
                            }
                            style={styles.roleImage}
                            resizeMode="contain"
                        />
                        <Text style={[styles.cardText, selectedRole === 'barber' && styles.selectedCardText]}>I Am Barber</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.registerButton}
                    onPress={() => router.push({ pathname: '/auth/sign-up', params: { role: selectedRole } })}
                >
                    <Text style={styles.registerButtonText}>Register</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => router.push({ pathname: '/auth/login', params: { role: selectedRole } })}
                >
                    <Text style={styles.loginButtonText}>Login</Text>
                </TouchableOpacity>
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
        paddingTop: 40,
        justifyContent: 'flex-start',
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 25,
        fontWeight: 'medium',
        marginBottom: 30,
        textAlign: 'left',
        color: colors.black,
        fontFamily: 'SF-Pro-Display-Medium',
    },
    cardsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
    },
    card: {
        width: '48%',
        aspectRatio: 1,
        backgroundColor: colors.white,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        padding: 10,
        // Shadow for iOS
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        // Elevation for Android
        elevation: 5,
    },
    selectedCard: {
        backgroundColor: '#235AFF',
        borderColor: '#235AFF',
    },
    roleImage: {
        width: 60,
        height: 60,
        marginBottom: 10,
    },
    cardText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        textAlign: 'center',
        fontFamily: 'SF-Pro-Display-Bold',
    },
    selectedCardText: {
        color: colors.white,
    },
    buttonContainer: {
        padding: 20,
        width: '100%',
    },
    registerButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
        width: '100%',
    },
    registerButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Montserrat_700Bold',
    },
    loginButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        width: '100%',
    },
    loginButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default RoleSelection;


