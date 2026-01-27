import React from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import BottomTabs from '../components/common/BottomTabs';
import Header from '../components/common/Header';
import SearchBar from '../components/common/SearchBar';
import Banner from '../components/user/Banner';
import SalonList from '../components/user/SalonList';
import ServiceTabs from '../components/user/ServiceTabs';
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
        </SafeAreaView >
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
