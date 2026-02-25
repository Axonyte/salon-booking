import React from 'react';
import { View, Text, Modal, Animated, TouchableOpacity, ScrollView, Image } from 'react-native';
import { styles } from './styles';
import { colors } from '../../constants/colors';
import { formatDate, toNormalizedISO } from '../../utils/dateTime';
import SignedImage from '../common/SignedImage';

const CalendarModal = ({
    visible,
    onClose,
    panY,
    backgroundOpacity,
    panResponder,
    barber,
    selectedServices,
    selectedDate,
    onSelectDate,
    allBookings,
    isDateAvailable
}) => {
    const today = React.useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    const ninetyDaysLater = React.useMemo(() => {
        const d = new Date(today);
        d.setDate(today.getDate() + 90);
        return d;
    }, [today]);

    const months = React.useMemo(() => {
        const monthsList = [];
        let current = new Date(today.getFullYear(), today.getMonth(), 1);

        while (current <= ninetyDaysLater) {
            const monthName = current.toLocaleString('default', { month: 'long' });
            const year = current.getFullYear();
            const daysInMonth = new Date(year, current.getMonth() + 1, 0).getDate();
            const offset = current.getDay();

            monthsList.push({
                name: `${monthName} ${year}`,
                month: current.getMonth(),
                year: year,
                days: daysInMonth,
                offset: offset
            });
            current.setMonth(current.getMonth() + 1);
        }
        return monthsList;
    }, [today, ninetyDaysLater]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <Animated.View
                    style={[styles.modalBlur, { opacity: backgroundOpacity }]}
                >
                    <TouchableOpacity
                        style={{ flex: 1 }}
                        activeOpacity={1}
                        onPress={onClose}
                    />
                </Animated.View>
                <Animated.View
                    style={[
                        styles.calendarSheet,
                        { transform: [{ translateY: panY }] }
                    ]}
                    {...panResponder.panHandlers}
                >
                    <View style={styles.sheetHeader}>
                        <View style={styles.dragHandle} />
                    </View>
                    <Text style={styles.bookingTitle}>Booking Detail</Text>
                    <View style={styles.barberInfo}>
                        <SignedImage
                            imageKey={barber?.avatar || barber?.image}
                            style={styles.barberAvatar}
                            fallback={<Image
                                source={{ uri: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?q=80&w=2669&auto=format&fit=crop' }}
                                style={styles.barberAvatar}
                            />}
                        />
                        <View>
                            <Text style={styles.barberName}>{barber?.name || 'Any Barber'}</Text>
                            <Text style={styles.barberRole}>{barber?.specialization || 'Professional Barber'}</Text>
                        </View>
                    </View>

                    <View style={styles.servicesList}>
                        {selectedServices.map((service, index) => (
                            <View key={index} style={styles.serviceItem}>
                                <Text style={styles.serviceItemName}>{service.name}</Text>
                                <Text style={styles.serviceItemPrice}>${service.price.toFixed(2)}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.daysHeader}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <Text key={d} style={styles.dayLabel}>{d}</Text>
                        ))}
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                        {months.map((month, mIdx) => (
                            <View key={mIdx} style={styles.monthContainer}>
                                <View style={styles.monthHeaderRow}>
                                    <Text style={styles.monthTitle}>{month.name}</Text>
                                    <View style={styles.monthLine} />
                                </View>
                                <View style={styles.calendarGrid}>
                                    {[...Array(month.offset)].map((_, i) => <View key={`empty-${i}`} style={styles.calendarDay} />)}
                                    {[...Array(month.days)].map((_, i) => {
                                        const day = i + 1;
                                        const dateObj = new Date(month.year, month.month, day);
                                        const dateStr = formatDate(dateObj);
                                        const isoStr = toNormalizedISO(dateObj);
                                        const isSelected = selectedDate === dateStr;

                                        const dateMs = dateObj.getTime();
                                        const todayMs = today.getTime();
                                        const futureLimitMs = ninetyDaysLater.getTime();

                                        const isPast = dateMs < todayMs;
                                        const isTooFar = dateMs > futureLimitMs;

                                        // Check if date is available for the given duration
                                        const isAvailable = isDateAvailable ? isDateAvailable(isoStr, allBookings) : true;
                                        const isDisabled = isPast || isTooFar || !isAvailable;

                                        return (
                                            <TouchableOpacity
                                                key={day}
                                                disabled={isDisabled}
                                                style={[
                                                    styles.calendarDay,
                                                    isSelected && styles.selectedCalendarDay
                                                ]}
                                                onPress={() => {
                                                    onSelectDate(dateStr);
                                                    onClose();
                                                }}
                                            >
                                                <Text style={[
                                                    styles.calendarDayText,
                                                    isSelected && styles.selectedCalendarDayText,
                                                    (isPast || isTooFar) && styles.pastDayText,
                                                    (!isPast && !isTooFar && !isAvailable) && { color: '#FF4D4D' }
                                                ]}>
                                                    {day}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                </Animated.View>
            </View>
        </Modal>
    );
};

export default CalendarModal;
