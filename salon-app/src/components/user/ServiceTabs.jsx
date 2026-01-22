import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const categories = [
    { id: 1, name: 'Hair Cut', icon: 'content-cut', type: 'MaterialCommunityIcons' },
    { id: 2, name: 'Hair Styling', icon: 'face-man', type: 'MaterialCommunityIcons' },
    { id: 3, name: 'Nail Art', icon: 'brush', type: 'Ionicons' },
    { id: 4, name: 'Massage', icon: 'spa', type: 'MaterialCommunityIcons' },
    { id: 5, name: 'Coloring', icon: 'color-palette', type: 'Ionicons' },
];

const ServiceTabs = () => {
    const [selected, setSelected] = useState(1);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Services</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {categories.map((item) => {
                    const isSelected = selected === item.id;
                    return (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.tab, isSelected && styles.activeTab]}
                            onPress={() => setSelected(item.id)}
                        >
                            {item.type === 'Ionicons' ? (
                                <Ionicons name={item.icon} size={20} color={isSelected ? colors.white : colors.secondary} />
                            ) : (
                                <MaterialCommunityIcons name={item.icon} size={20} color={isSelected ? colors.white : colors.secondary} />
                            )}
                            <Text style={[styles.tabText, isSelected && styles.activeTabText]}>{item.name}</Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingLeft: 20,
        marginTop: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
    },
    scrollContent: {
        paddingRight: 20,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginRight: 12,
        borderWidth: 1,
        borderColor: colors.lightGray,
    },
    activeTab: {
        backgroundColor: '#235AFF', 
        borderColor: '#235AFF',
    },
    tabText: {
        marginLeft: 8,
        fontSize: 14,
        color: colors.secondary,
        fontWeight: '500',
    },
    activeTabText: {
        color: colors.white,
    },
});

export default ServiceTabs;

