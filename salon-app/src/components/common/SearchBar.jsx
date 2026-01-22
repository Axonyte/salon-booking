import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../../constants/colors';

const SearchBar = () => {
    return (
        <View style={styles.container}>
            <Ionicons name="search" size={20} color={colors.secondary} style={styles.icon} />
            <TextInput
                placeholder="Search your Barber"
                style={styles.input}
                placeholderTextColor={colors.secondary}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.gray,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 25,
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: colors.black,
    },
});

export default SearchBar;

