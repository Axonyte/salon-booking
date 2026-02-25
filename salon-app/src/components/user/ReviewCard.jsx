import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import SignedImage from '../common/SignedImage';

const ReviewCard = ({ review }) => (
    <View style={styles.reviewCard}>
        <View style={styles.reviewHeader}>
            <View style={styles.reviewerInfo}>
                <SignedImage
                    imageKey={review.avatar || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=2574&auto=format&fit=crop'}
                    style={styles.avatar}
                />
                <Text style={styles.reviewerName}>{review.name || 'Mr. Jack'}</Text>
            </View>
            <Text style={styles.reviewDate}>{review.date || 'Today'}</Text>
        </View>
        <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(s => (
                <Ionicons
                    key={s}
                    name="star"
                    size={14}
                    color={s <= (review.rating || 5) ? "#FF9529" : "#E0E0E0"}
                    style={{ marginRight: 2 }}
                />
            ))}
        </View>
        <Text style={styles.reviewText}>
            {review.comment || "The rental car was clean, reliable, and the service was quick and efficient. Overall, the experience was hassle-free and enjoyable."}
        </Text>
    </View>
);

const styles = StyleSheet.create({
    reviewCard: {
        backgroundColor: '#F9F9F9',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        alignItems: 'center',
    },
    reviewerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 10,
    },
    reviewerName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.black,
        fontFamily: 'Inter_600SemiBold',
    },
    reviewDate: {
        fontSize: 12,
        color: colors.secondary,
        fontFamily: 'Inter_400Regular',
    },
    starsRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    reviewText: {
        fontSize: 13,
        color: colors.secondary,
        lineHeight: 20,
        fontFamily: 'Inter_400Regular',
    },
});

export default ReviewCard;

