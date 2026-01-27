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
                        <View key={item.id} style={[styles.tabShadow, isSelected && styles.activeTabShadow]}>
                            <TouchableOpacity
                                style={[styles.tab, isSelected && styles.activeTab]}
                                onPress={() => setSelected(item.id)}
                            >
                                {item.type === 'Ionicons' ? (
                                    <Ionicons name={item.icon} size={20} color={isSelected ? colors.white : "#939393"} />
                                ) : (
                                    <MaterialCommunityIcons name={item.icon} size={20} color={isSelected ? colors.white : "#939393"} />
                                )}
                                <Text style={[styles.tabText, isSelected && styles.activeTabText]}>{item.name}</Text>
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingLeft: 20,
        marginTop: 32,
        marginBottom: 30
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 0,
        fontFamily: 'Inter_700Bold',
    },
    scrollContent: {
        paddingRight: 20,
        paddingVertical: 25,
    },
    tabShadow: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        marginRight: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 15,
        elevation: 3,
    },
    activeTabShadow: {
        backgroundColor: '#235AFF',
        elevation: 0,
        shadowOpacity: 0,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 30,
    },
    activeTab: {
        backgroundColor: '#235AFF',
    },
    tabText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#939393',
        fontWeight: '500',
        fontFamily: 'Inter_500Medium',
    },
    activeTabText: {
        color: colors.white,
    },
});

export default ServiceTabs;

