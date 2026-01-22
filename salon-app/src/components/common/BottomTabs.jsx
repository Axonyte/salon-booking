import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const BottomTabs = () => {
    const router = useRouter();
    const pathname = usePathname();

    const tabs = [
        { name: 'Home', icon: 'home', iconOutline: 'home-outline', path: '/home' },
        { name: 'Bookings', icon: 'calendar', iconOutline: 'calendar-outline', path: '/bookings' },
        { name: 'Favourites', icon: 'heart', iconOutline: 'heart-outline', path: '/favourites' },
        { name: 'Profile', icon: 'person', iconOutline: 'person-outline', path: '/profile' },
    ];

    const handlePress = (tabPath) => {
        if (pathname !== tabPath) {
            router.replace(tabPath);
        }
    };

    return (
        <View style={styles.container}>
            {tabs.map((tab) => {
                const isActive = pathname === tab.path || (pathname === '/' && tab.path === '/home');
                return (
                    <TouchableOpacity
                        key={tab.name}
                        style={styles.tab}
                        onPress={() => handlePress(tab.path)}
                    >
                        <Ionicons
                            name={isActive ? tab.icon : tab.iconOutline}
                            size={24}
                            color={isActive ? '#2C5FFF' : colors.secondary}
                        />
                        <Text style={[styles.label, isActive && styles.activeLabel]}>{tab.name}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.gray,
        paddingBottom: Platform.OS === 'ios' ? 25 : 10, // Adjust for iPhone notch if needed, though SafeAreaView in Home might handle it
    },
    tab: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 10,
        marginTop: 4,
        color: colors.secondary,
    },
    activeLabel: {
        color: '#2C5FFF',
        fontWeight: 'bold',
    },
});

export default BottomTabs;

