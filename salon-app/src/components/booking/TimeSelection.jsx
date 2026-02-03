import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles, BOX_WIDTH, GAP } from './styles';
import { minutesToTimeString, timeToMinutes } from '../../utils/dateTime';

const TimeSelection = ({
    timeSlots,
    totalDuration,
    selectedTime,
    isBookingsLoading,
    isSlotBusy,
    isSlotSelectable,
    isSlotInSelectedRange,
    isSlotFirstInRange,
    isSlotLastInRange,
    onToggleTimeSlot
}) => {
    return (
        <View>
            <View style={styles.sectionHeader}>
                <View>
                    <Text style={styles.sectionTitle}>Select Time ({totalDuration} Mins)</Text>
                    {selectedTime && (
                        <Text style={styles.selectedRangeText}>
                            Selected: {selectedTime} - {minutesToTimeString(timeToMinutes(selectedTime) + totalDuration)}
                        </Text>
                    )}
                </View>
                <Text style={styles.timeRangeText}>12:00 PM - 8:00 PM</Text>
            </View>

            {isBookingsLoading ? (
                <View style={{ height: 200, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#235AFF" />
                </View>
            ) : (
                <View style={styles.timeSlotsContainer}>
                    {timeSlots.map((time, index) => {
                        const isBusy = isSlotBusy(time);
                        const isSelectable = isSlotSelectable(index);
                        const isSelected = isSlotInSelectedRange(time);
                        const isFirst = isSlotFirstInRange(time);
                        const isLast = isSlotLastInRange(time);

                        const isStartOfRow = index % 4 === 0;
                        const isEndOfRow = index % 4 === 3;

                        const shouldConnectRight = isSelected && !isLast && !isEndOfRow;
                        const shouldConnectLeft = isSelected && !isFirst && !isStartOfRow;

                        const isUIDisabled = isBusy || (!isSelected && !isSelectable);

                        return (
                            <TouchableOpacity
                                key={time}
                                disabled={isUIDisabled}
                                style={[
                                    styles.timeSlot,
                                    isEndOfRow && { marginRight: 0 },
                                    isBusy && styles.busyTimeSlot,
                                    isUIDisabled && !isBusy && styles.unavailableTimeSlot,
                                    isSelected && styles.selectedTimeSlot,
                                    shouldConnectRight && {
                                        width: BOX_WIDTH + GAP + 2,
                                        marginRight: -2,
                                        borderRightWidth: 0,
                                        borderTopRightRadius: 0,
                                        borderBottomRightRadius: 0,
                                        zIndex: 2,
                                    },
                                    shouldConnectLeft && {
                                        borderLeftWidth: 0,
                                        borderTopLeftRadius: 0,
                                        borderBottomLeftRadius: 0,
                                    }
                                ]}
                                onPress={() => onToggleTimeSlot(time)}
                            >
                                <Text style={[
                                    styles.timeText,
                                    isBusy && styles.busyTimeText,
                                    (isUIDisabled && !isBusy) && styles.unavailableTimeText,
                                    isSelected && styles.selectedTimeText
                                ]}>
                                    {time}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}
        </View>
    );
};

export default React.memo(TimeSelection);
