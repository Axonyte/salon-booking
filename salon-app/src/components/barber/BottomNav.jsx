import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';

const BarberBottomNav = ({ activeRoute }) => {
    const insets = useSafeAreaInsets();

    const tabs = [
        { name: 'Home', route: '/barber/dashboard', icon: 'home-outline', iconActive: 'home', label: 'Home' },
        { name: 'Bookings', route: '/barber/bookings', icon: 'calendar-outline', iconActive: 'calendar', label: 'Bookings' },
        { name: 'Services', route: '/barber/services', icon: 'heart-outline', iconActive: 'heart', label: 'Services' },
        { name: 'Profile', route: '/barber/profile', icon: 'person-outline', iconActive: 'person', label: 'Profile' },
    ];


    return (
        <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 15) }]}>
            {tabs.map((tab) => {
                const isActive = activeRoute === tab.route;
                return (
                    <Link href={tab.route} replace asChild key={tab.name}>
                        <TouchableOpacity style={styles.navItem}>
                            <Ionicons
                                name={isActive ? tab.iconActive : tab.icon}
                                size={24}
                                color={isActive ? '#235AFF' : '#999'}
                            />
                            <Text style={[styles.navText, isActive && styles.navTextActive]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    </Link>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 10,
        paddingHorizontal: 20,
        elevation: 8,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    navText: {
        fontSize: 12,
        color: '#999',
        fontFamily: 'Inter_400Regular',
    },
    navTextActive: {
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
});

export default BarberBottomNav;
