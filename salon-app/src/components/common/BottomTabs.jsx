import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';

const BottomTabs = () => {
    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    const tabs = [
        { name: 'Home', icon: 'home', iconOutline: 'home-outline', path: '/home' },
        { name: 'Bookings', icon: 'calendar', iconOutline: 'calendar-outline', path: '/bookings' },
        { name: 'Profile', icon: 'person', iconOutline: 'person-outline', path: '/profile' },
    ];

    const handlePress = (tabPath) => {
        if (pathname !== tabPath) {
            router.replace(tabPath);
        }
    };

    return (
        <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 15) }]}>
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
