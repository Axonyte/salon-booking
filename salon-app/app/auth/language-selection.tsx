import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { I18nManager, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';
import { saveLanguage, getLanguage } from '../../src/utils/storage';
import * as Updates from 'expo-updates';

interface Language {
    id: string;
    name: string;
    code: string;
    flag: string;
}

const languages: Language[] = [
    {
        id: '1',
        name: 'English',
        code: 'en',
        flag: 'https://flagcdn.com/w160/us.png'
    },
    {
        id: '2',
        name: 'العربية',
        code: 'ar',
        flag: 'https://flagcdn.com/w160/sa.png'
    },
];

const LanguageSelection: React.FC = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const role = (params.role as string) || 'customer';
    const action = params.action as string;

    const [selectedLanguage, setSelectedLanguage] = useState<string>('en');

    useEffect(() => {
        const loadLanguage = async () => {
            const lang = await getLanguage();
            if (lang) {
                setSelectedLanguage(lang);
            }
        };
        loadLanguage();
    }, []);

    const handleContinue = async () => {
        await saveLanguage(selectedLanguage);

        const isRTL = selectedLanguage === 'ar';
        if (I18nManager.isRTL !== isRTL) {
            I18nManager.allowRTL(isRTL);
            I18nManager.forceRTL(isRTL);
            try {
                await Updates.reloadAsync();
            } catch (error) {
                // Fallback if Updates not available (e.g. dev client without updates)
                console.log("Could not reload bundle to apply RTL changes immediately");
            }
        }

        if (action === 'register') {
            router.push({ pathname: '/auth/sign-up', params: { role, language: selectedLanguage } });
        } else if (action === 'login') {
            router.push({ pathname: '/auth/login', params: { role, language: selectedLanguage } });
        } else {
            // Coming from splash screen (initial language selection)
            router.replace('/auth/role-selection');
        }
    };

    const isRTL = selectedLanguage === 'ar';

    const translations = {
        title: isRTL ? 'اختر لغتك' : 'Select Your Language',
        continue: isRTL ? 'استمرار' : 'Continue'
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.logoText}>Logo Here</Text>
            </View>

            <View style={styles.content}>
                <Text style={[styles.title, isRTL && { textAlign: 'right' }]}>
                    {translations.title}
                </Text>

                <View style={styles.languageList}>
                    {languages.map((item) => {
                        const isSelected = selectedLanguage === item.code;
                        return (
                            <TouchableOpacity
                                key={item.id}
                                style={[
                                    styles.languageItem,
                                    isSelected && styles.selectedLanguageItem,
                                    isRTL && { flexDirection: 'row-reverse' }
                                ]}
                                onPress={() => setSelectedLanguage(item.code)}
                            >
                                <Text style={styles.languageName}>{item.name}</Text>
                                <View style={styles.flagContainer}>
                                    <Image
                                        source={{ uri: item.flag }}
                                        style={styles.flagImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <View style={styles.bottomContainer}>
                <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                    <Text style={styles.buttonText}>{translations.continue}</Text>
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
    header: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 70,
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#235AFF',
        fontFamily: 'Montserrat_700Bold',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 23,
        fontFamily: 'SF-Pro-Display-Bold',
    },
    languageList: {
        gap: 14,
    },
    languageItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 17,
        paddingHorizontal: 17,
        borderWidth: 1,
        borderColor: '#0000004D',
        borderRadius: 15,
        backgroundColor: colors.white,
    },
    selectedLanguageItem: {
        borderColor: '#235AFF',
    },
    languageName: {
        fontSize: 14,
        color: '#000000ff',
        fontFamily: 'SF-Pro-Display-Medium',
    },
    flagContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F5F5F5',
        overflow: 'hidden',
    },
    flagImage: {
        width: '100%',
        height: '100%',
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    continueButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default LanguageSelection;
