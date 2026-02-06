import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import SalonCard from './SalonCard';

import { useCustomerBranches } from '../../hooks/customer/useCustomerBranches';
import { ActivityIndicator } from 'react-native';

const SalonList = () => {
    const { data: branches, isLoading, error } = useCustomerBranches();

    if (isLoading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>Error loading salons</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Nearby Salons</Text>
            {branches && branches.length > 0 ? (
                branches.map((branch) => (
                    <SalonCard
                        key={branch.id}
                        id={branch.id}
                        branchId={branch.id}
                        name={branch.name}
                        address={branch.address}
                        rating={branch.rating || 4.5}
                        reviews={branch.reviewsCount || 0}
                        distance="Nearby"
                        image={branch.images && branch.images.length > 0 ? branch.images[0] : null}
                        description={branch.description}
                    />
                ))
            ) : (
                <Text style={styles.noDataText}>No salons found nearby</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        marginTop: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 25,
    },
    centerContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    errorText: {
        color: 'red',
        fontSize: 16,
    },
    noDataText: {
        textAlign: 'center',
        color: colors.secondary,
        fontSize: 16,
        marginTop: 20,
    },
});

export default SalonList;

