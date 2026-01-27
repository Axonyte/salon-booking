import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/constants/colors';

const UploadPicture = () => {
    const router = useRouter();

    const photos = [
        { id: '1', uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=2788&auto=format&fit=crop' },
        { id: '2', uri: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=2787&auto=format&fit=crop' },
        { id: '3', uri: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=2550&auto=format&fit=crop' },
        { id: '4', uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=2564&auto=format&fit=crop' },
        { id: '5', uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2787&auto=format&fit=crop' },
        { id: '6', uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2787&auto=format&fit=crop' },
        { id: '7', uri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2787&auto=format&fit=crop' },
        { id: '8', uri: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=2787&auto=format&fit=crop' },
        { id: '9', uri: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=2662&auto=format&fit=crop' },
        { id: '10', uri: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=2459&auto=format&fit=crop' },
        { id: '11', uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=2560&auto=format&fit=crop' },
        { id: '12', uri: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=2560&auto=format&fit=crop' },
    ];

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.photoContainer}
            onPress={() => router.back()}
        >
            <Image source={{ uri: item.uri }} style={styles.photo} />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                    <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Upload Picture</Text>
            </View>

            <FlatList
                data={photos}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                numColumns={3}
                contentContainerStyle={styles.gridContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        justifyContent: 'center',
        position: 'relative',
        marginBottom: 10,
    },
    backButtonContainer: {
        position: 'absolute',
        left: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backText: {
        fontSize: 14,
        color: colors.black,
        marginLeft: 4,
        fontFamily: 'Inter_400Regular',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Inter_700Bold',
        color: colors.black,
    },
    gridContent: {
        paddingHorizontal: 2,
    },
    photoContainer: {
        flex: 1 / 3,
        aspectRatio: 1,
        padding: 2,
    },
    photo: {
        flex: 1,
        borderRadius: 4,
    },
});

export default UploadPicture;
