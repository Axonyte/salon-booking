import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles, BOX_WIDTH } from './styles';
import { colors } from '../../constants/colors';

const DateSelection = ({ dates, selectedDate, onSelectDate, onOpenCalendar }) => {
    const isExternalDate = !dates.some(d => d.date === selectedDate);

    return (
        <View>
            <Text style={[styles.sectionTitle, { marginBottom: 15 }]}>Select Date</Text>
            <View style={styles.datesContainer}>
                {dates.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        disabled={item.isBlocked}
                        style={[
                            styles.dateCard,
                            selectedDate === item.date && styles.selectedDateCard,
                            item.isBlocked && { borderColor: '#FF4D4D', backgroundColor: '#FFF5F5' }
                        ]}
                        onPress={() => onSelectDate(item.date)}
                    >
                        <Text style={[
                            styles.dayText,
                            selectedDate === item.date && styles.selectedDayText,
                            item.isBlocked && { color: '#FF4D4D' }
                        ]}>{item.day}</Text>
                        <Text style={[
                            styles.dateText,
                            selectedDate === item.date && styles.selectedDateText,
                            item.isBlocked && { color: '#FF4D4D' }
                        ]}>{item.date}</Text>
                        <Text style={[
                            styles.durationText,
                            selectedDate === item.date && styles.selectedDurationText,
                            item.isBlocked && { color: '#FF4D4D' }
                        ]}>{item.isBlocked ? 'Busy' : item.duration}</Text>
                    </TouchableOpacity>
                ))}

                <TouchableOpacity
                    style={[
                        styles.pickDateCard,
                        isExternalDate && styles.selectedDateCard
                    ]}
                    onPress={onOpenCalendar}
                >
                    <Ionicons
                        name={isExternalDate ? "calendar" : "calendar-outline"}
                        size={BOX_WIDTH * (isExternalDate ? 0.35 : 0.4)}
                        color={isExternalDate ? "#235AFF" : colors.black}
                    />
                    <Text style={[
                        styles.pickDateText,
                        isExternalDate && styles.selectedDateText
                    ]}>
                        {isExternalDate ? selectedDate : 'Pick a Date'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default DateSelection;
