import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../../src/components/common/BottomTabs';
import { colors } from '../../src/constants/colors';

const Profile = () => {
    const router = useRouter();

    const menuItems = [
        {
            id: '1',
            title: 'Profile Setting',
            route: '/profile-setting',
            icon: 'chevron-forward'
        },
        {
            id: '2',
            title: 'Security Password',
            route: '/security-password',
            icon: 'chevron-forward'
        }
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Profile Image */}
                <View style={styles.profileImageContainer}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2787&auto=format&fit=crop' }}
                        style={styles.profileImage}
                    />
                    <TouchableOpacity style={styles.editIconContainer}>
                        <Ionicons name="create-outline" size={20} color={colors.white} />
                    </TouchableOpacity>
                </View>

                {/* Menu Items */}
                <View style={styles.menuContainer}>
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.menuItem}
                            onPress={() => router.push(item.route)}
                        >
                            <Text style={styles.menuItemText}>{item.title}</Text>
                            <Ionicons name={item.icon} size={20} color="#8F8F8F" />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <BottomTabs />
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
    },
    profileImageContainer: {
        alignSelf: 'center',
        marginBottom: 60,
        position: 'relative',
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    editIconContainer: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#235AFF',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: colors.white,
    },
    menuContainer: {
        paddingHorizontal: 20,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.white,
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderRadius: 15,
        marginBottom: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    menuItemText: {
        fontSize: 16,
        fontFamily: 'Inter_500Medium',
        color: colors.black,
    },
});

export default Profile;


