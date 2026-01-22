import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const Header = () => {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchModalVisible, setSearchModalVisible] = useState(false);
    const [location, setLocation] = useState("Lakewood, California");
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [recentLocations, setRecentLocations] = useState([
        { id: '1', name: 'White Wall Salon', address: 'Al Othaim Mall' },
        { id: '2', name: 'White Wall Salon', address: 'Olaya' },
    ]);

    const handleLocationPress = () => {
        setSearchModalVisible(true);
    };

    const handleSelectLocation = (loc) => {
        setLocation(loc.name);
        setSearchModalVisible(false);
    };

    const handleRemoveLocation = (id) => {
        setRecentLocations(prevLocations => prevLocations.filter(loc => loc.id !== id));
    };

    const handleUseCurrentLocation = async () => {
        setLoadingLocation(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission to access location was denied');
                setLoadingLocation(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            let addressResponse = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
            });

            if (addressResponse.length > 0) {
                const addr = addressResponse[0];
                const locationName = `${addr.city || addr.name}, ${addr.region || addr.country}`;
                setLocation(locationName);
                setSearchModalVisible(false);
            }
        } catch (error) {
            Alert.alert('Error', 'Could not fetch location');
        } finally {
            setLoadingLocation(false);
        }
    };


    return (
        <View style={styles.container}>
            <View style={styles.locationContainer}>
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={24} color={colors.blue} />
                    <Text style={styles.locationLabel}>Location</Text>
                </View>
                <TouchableOpacity style={styles.addressRow} onPress={handleLocationPress}>
                    <Text style={styles.addressText}>{location}</Text>
                    <Ionicons name="chevron-down" size={20} color={colors.black} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => setModalVisible(true)}>
                <View style={styles.iconWrapper}>
                    <Ionicons name="notifications-outline" size={24} color={colors.black} />
                    <View style={styles.badge} />
                </View>
            </TouchableOpacity>

            {/* Notification Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setModalVisible(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalText}>No Notifications Yet</Text>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Location Search Modal */}
            <Modal
                animationType="slide"
                transparent={false}
                visible={searchModalVisible}
                onRequestClose={() => setSearchModalVisible(false)}
            >
                <View style={styles.searchModalContainer}>
                    <View style={styles.searchHeader}>
                        <TouchableOpacity onPress={() => setSearchModalVisible(false)}>
                            <Ionicons name="chevron-back" size={24} color={colors.black} />
                        </TouchableOpacity>
                        <Text style={styles.searchHeaderTitle}>Search Location</Text>
                        <View style={{ width: 24 }} />
                    </View>

                    <View style={styles.searchInputContainer}>
                        <Ionicons name="search-outline" size={20} color={colors.secondary} style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Enter address or city name"
                            placeholderTextColor={colors.secondary}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    <Text style={styles.recentTitle}>Recent Locations</Text>

                    <View style={{ flex: 1 }}>
                        <FlatList
                            data={recentLocations}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={styles.locationItem} onPress={() => handleSelectLocation(item)}>
                                    <View style={styles.locationIconContainer}>
                                        <Ionicons name="location-outline" size={24} color={colors.black} />
                                    </View>
                                    <View style={styles.locationInfo}>
                                        <Text style={styles.locationName}>{item.name}</Text>
                                        <Text style={styles.locationAddress}>- {item.address}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => handleRemoveLocation(item.id)}>
                                        <Ionicons name="close" size={20} color={colors.black} />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            )}
                            contentContainerStyle={styles.listContainer}
                        />
                    </View>

                    <View style={styles.bottomButtonContainer}>
                        <TouchableOpacity style={styles.useLocationButton} onPress={handleUseCurrentLocation} disabled={loadingLocation}>
                            {loadingLocation ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.useLocationButtonText}>Use Current Location</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 20,
        marginBottom: 30,
    },
    locationContainer: {
        flex: 1,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    locationLabel: {
        fontSize: 14,
        color: colors.secondary,
        marginLeft: 4,
        fontWeight: '500',
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    addressText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.black,
        marginRight: 4,
    },
    iconWrapper: {
        padding: 8,
        backgroundColor: colors.white,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 10,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
        borderWidth: 1.5,
        borderColor: colors.white,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 5,
    },
    modalText: {
        fontSize: 16,
        color: colors.black,
    },
    // Search Modal Styles
    searchModalContainer: {
        flex: 1,
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingTop: 50,
    },
    searchHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 17,
        marginBottom: 20,
    },
    searchHeaderTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.gray,
        borderRadius: 10,
        paddingHorizontal: 15,
        height: 50,
        marginBottom: 25,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: colors.grayalt,
        fontFamily: 'Inter_400Regular',
    },
    recentTitle: {
        fontSize: 18,
        fontWeight: 'semi-bold',
        fontFamily: 'Inter_600SemiBold',
        color: colors.black,
        marginBottom: 25,
    },
    listContainer: {
        paddingBottom: 20,
    },
    locationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    locationIconContainer: {
        marginRight: 15,
    },
    locationInfo: {
        flex: 1,
    },
    locationName: {
        fontSize: 16,
        fontWeight: 'medium',
        fontFamily: 'Inter_600SemiBold',
        color: colors.black,
        marginBottom: 2,
    },
    locationAddress: {
        fontSize: 14,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    bottomButtonContainer: {
        marginBottom: 30,
        marginTop: 10,
    },
    useLocationButton: {
        backgroundColor: '#235AFF',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    useLocationButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default Header;

