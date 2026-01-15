import React from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import Banner from '../components/Banner';
import BottomTabs from '../components/BottomTabs';
import Header from '../components/Header';
import SalonList from '../components/SalonList';
import SearchBar from '../components/SearchBar';
import ServiceTabs from '../components/ServiceTabs';
import { colors } from '../constants/colors';

const HomeScreen = () => {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.mainContent}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    <Header />
                    <SearchBar />
                    <Banner />
                    <ServiceTabs />
                    <SalonList />
                    <View style={{ height: 20 }} />
                </ScrollView>
            </View>
            <BottomTabs />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    mainContent: {
        flex: 1,
    },
});

export default HomeScreen;
