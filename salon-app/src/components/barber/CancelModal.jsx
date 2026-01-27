import React from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/colors';

const CancelModal = ({ visible, onCancel, onKeep, reason, setReason }) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onKeep}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity
                    style={styles.modalBackground}
                    activeOpacity={1}
                    onPress={onKeep}
                />
                <View style={styles.modalContent}>
                    <View style={styles.modalHandle} />
                    <Text style={styles.modalTitle}>Cancel Booking</Text>

                    <Text style={styles.inputLabel}>Type Your Reason</Text>
                    <View style={styles.textAreaContainer}>
                        <TextInput
                            style={styles.textArea}
                            multiline
                            numberOfLines={4}
                            placeholder=""
                            value={reason}
                            onChangeText={setReason}
                            textAlignVertical="top"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.modalCancelButton}
                        onPress={onCancel}
                    >
                        <Text style={styles.modalCancelButtonText}>Yes, Cancel Booking</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.modalKeepButton}
                        onPress={onKeep}
                    >
                        <Text style={styles.modalKeepButtonText}>Keep Appointment</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modalBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 20,
        paddingBottom: 30,
        width: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#E0E0E0',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.black,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'Inter_700Bold',
    },
    inputLabel: {
        fontSize: 14,
        color: colors.black,
        marginBottom: 10,
        fontFamily: 'Inter_600SemiBold',
    },
    textAreaContainer: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        marginBottom: 20,
        backgroundColor: colors.white,
    },
    textArea: {
        padding: 15,
        fontSize: 14,
        color: colors.black,
        minHeight: 120,
        fontFamily: 'Inter_400Regular',
    },
    modalCancelButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 12,
    },
    modalCancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#235AFF',
        fontFamily: 'Inter_600SemiBold',
    },
    modalKeepButton: {
        backgroundColor: '#235AFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    modalKeepButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'Inter_700Bold',
    },
});

export default CancelModal;
