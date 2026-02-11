import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Dimensions,
    Modal,
    FlatList,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const COLORS = {
    background: '#FFFFFF',
    text: '#000000',
    subText: '#666666',
    inputBorder: '#E5E7EB', // Light grey border
    inputBg: '#FFFFFF',
    primaryBtn: '#000000', // Black button
    primaryBtnText: '#FFFFFF',
    purpleAccent: '#C084FC', // Subtle purple for background blur
    blueAccent: '#60A5FA',   // Subtle blue for background blur
};

const OCCUPATION_OPTIONS = [
    'Farmer',
    'MSME Owner',
    'Laborer',
    'Entrepreneur',
    'Student',
    'Elderly (60+)',
    'Salaried',
    'Self-Employed',
    'Street Vendor',
    'Driver',
    'Construction Worker',
    'Artisan',
    'Other'
];

const STEPS = [
    { key: 'occupation', title: 'Occupation', subtitle: 'What do you do for a living?', type: 'select', placeholder: 'Select Occupation' },
    { key: 'income', title: 'Monthly Income', subtitle: 'Rough estimate of your earnings', type: 'input', placeholder: 'Ex: 25000' },
    { key: 'expense', title: 'Monthly Expenses', subtitle: 'Your average monthly spend', type: 'input', placeholder: 'Ex: 10000' },
    { key: 'emi', title: 'Existing EMI', subtitle: 'Total EMI you pay currently', type: 'input', placeholder: 'Ex: 5000' },
];

const GradientBlurCircle = ({ color, size, x, y, opacity }) => (
    <View style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
    }}>
        {Array.from({ length: 30 }).map((_, i) => {
            const currentSize = size - (i * (size / 30));
            const currentOpacity = (opacity / 30) * (i / 10);
            return (
                <View
                    key={i}
                    style={{
                        position: 'absolute',
                        width: currentSize,
                        height: currentSize,
                        borderRadius: currentSize / 2,
                        backgroundColor: color,
                        opacity: 0.03 + (i * 0.002),
                    }}
                />
            );
        })}
    </View>
);

const FinancialWizardScreen = ({ navigation, route }) => {
    const { language, personalDetails } = route.params || {};
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        occupation: '',
        income: '',
        expense: '',
        emi: '',
    });
    const [isPickerVisible, setPickerVisible] = useState(false);
    const [customOccupation, setCustomOccupation] = useState('');

    const activeStep = STEPS[currentStep];

    const handleNext = async () => {
        if (!formData[activeStep.key]) return; // Basic validation

        // If occupation is 'Other', require custom occupation
        if (activeStep.key === 'occupation' && formData.occupation === 'Other' && !customOccupation.trim()) {
            return;
        }

        if (currentStep < STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            // Finish & Save
            try {
                const json = await AsyncStorage.getItem('user_profile');
                const existingData = json ? JSON.parse(json) : {};

                const finalOccupation = formData.occupation === 'Other' && customOccupation.trim()
                    ? customOccupation.trim()
                    : formData.occupation;

                const updatedData = {
                    ...existingData,
                    financial: {
                        occupation: finalOccupation,
                        income: formData.income,
                        expense: formData.expense,
                        emi: formData.emi
                    },
                    lastUpdated: new Date().toISOString()
                };

                await AsyncStorage.setItem('user_profile', JSON.stringify(updatedData));
                console.log('✅ Saved financial details:', updatedData);

                navigation.replace('Landing', {
                    language,
                    userProfile: { ...personalDetails, ...updatedData } // Merge for immediate use if needed
                });
            } catch (error) {
                console.error('Error saving financial details:', error);
                // Navigate anyway to avoid blocking user
                navigation.replace('Landing', {
                    language,
                    userProfile: { ...personalDetails, ...formData }
                });
            }
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        } else {
            navigation.goBack();
        }
    };

    const updateData = (val) => {
        setFormData(prev => ({ ...prev, [activeStep.key]: val }));
    };

    const handleOccupationSelect = (item) => {
        // Explicitly set occupation to ensure key correctness
        setFormData(prev => ({ ...prev, occupation: item }));
        setPickerVisible(false);
    };

    const renderInput = () => {
        if (activeStep.type === 'select') {
            return (
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>{activeStep.title}</Text>
                    <TouchableOpacity
                        style={styles.inputWrapper}
                        onPress={() => setPickerVisible(true)}
                    >
                        <TextInput
                            style={[styles.input, { paddingRight: 40 }]}
                            placeholder={activeStep.placeholder}
                            placeholderTextColor="#999"
                            value={formData.occupation === 'Other' && customOccupation ? customOccupation : formData.occupation}
                            editable={false}
                            pointerEvents="none"
                        />
                        <MaterialCommunityIcons name="chevron-down" size={24} color="#666" style={styles.inputIcon} />
                    </TouchableOpacity>

                    {/* Occupation Picker Modal */}
                    <Modal
                        visible={isPickerVisible}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setPickerVisible(false)}
                    >
                        <View style={styles.modalOverlay}>
                            <View style={styles.calendarContainer}>
                                <View style={styles.calendarHeader}>
                                    <Text style={styles.calendarTitle}>Select Occupation</Text>
                                    <TouchableOpacity onPress={() => setPickerVisible(false)}>
                                        <MaterialCommunityIcons name="close" size={24} color="#000" />
                                    </TouchableOpacity>
                                </View>

                                <FlatList
                                    data={OCCUPATION_OPTIONS}
                                    extraData={formData}
                                    keyExtractor={(item) => item}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={[
                                                styles.yearItem,
                                                formData.occupation === item && styles.yearItemActive
                                            ]}
                                            onPress={() => handleOccupationSelect(item)}
                                        >
                                            <Text style={[
                                                styles.yearText,
                                                formData.occupation === item && styles.yearTextActive
                                            ]}>{item}</Text>
                                        </TouchableOpacity>
                                    )}
                                    style={{ maxHeight: 400 }}
                                />
                            </View>
                        </View>
                    </Modal>

                    {/* Custom Occupation Input (shown when 'Other' is selected) */}
                    {formData.occupation === 'Other' && (
                        <View style={{ marginTop: 16 }}>
                            <Text style={styles.label}>Please specify your occupation</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your occupation"
                                    placeholderTextColor="#999"
                                    value={customOccupation}
                                    onChangeText={setCustomOccupation}
                                    autoFocus
                                />
                            </View>
                        </View>
                    )}
                </View>
            );
        }

        return (
            <View style={styles.inputGroup}>
                <Text style={styles.label}>{activeStep.title}</Text>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder={activeStep.placeholder}
                        placeholderTextColor="#999"
                        keyboardType="numeric"
                        value={formData[activeStep.key]}
                        onChangeText={updateData}
                        autoFocus
                    />
                    {/* Static Rupee Icon for financial inputs */}
                    {activeStep.type === 'input' && <Text style={styles.currencyPrefix}>₹</Text>}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

            {/* Same Gradient Background as Personal Details */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color="#C084FC" size={300} x={width} y={0} opacity={0.6} />
                <GradientBlurCircle color="#60A5FA" size={250} x={width - 50} y={80} opacity={0.5} />
                <GradientBlurCircle color="#F472B6" size={200} x={width - 100} y={-20} opacity={0.4} />
            </View>

            <View style={styles.contentContainer}>
                {/* Simple Progress Indicator */}
                <View style={styles.progressHeader}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
                    </TouchableOpacity>
                    <View style={styles.progressTrack}>
                        <View style={[styles.progressBar, { width: `${((currentStep + 1) / STEPS.length) * 100}%` }]} />
                    </View>
                    <Text style={styles.stepCount}>{currentStep + 1}/{STEPS.length}</Text>
                </View>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Financial Details</Text>
                    <Text style={styles.subtitle}>{activeStep.subtitle}</Text>
                </View>

                {/* Content */}
                <View style={styles.formContainer}>
                    {renderInput()}
                </View>

                {/* Next Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.primaryButton, !formData[activeStep.key] && styles.disabledButton]}
                        onPress={handleNext}
                        disabled={!formData[activeStep.key]}
                    >
                        <Text style={styles.primaryButtonText}>
                            {currentStep === STEPS.length - 1 ? 'Finish' : 'Next'}
                        </Text>
                    </TouchableOpacity>
                </View>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        position: 'relative',
    },
    topBlurContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.6,
        overflow: 'hidden',
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
    },
    progressHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    backButton: {
        marginRight: 15,
    },
    progressTrack: {
        flex: 1,
        height: 4,
        backgroundColor: '#E5E7EB',
        borderRadius: 2,
        marginRight: 15,
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#000',
        borderRadius: 2,
    },
    stepCount: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#000',
    },
    header: {
        marginBottom: 40,
        marginTop: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.subText,
        fontWeight: '400',
    },
    formContainer: {
        flex: 1,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
    },
    inputWrapper: {
        position: 'relative',
        justifyContent: 'center',
    },
    input: {
        backgroundColor: COLORS.inputBg,
        borderWidth: 1.5,
        borderColor: COLORS.inputBorder,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },
    inputIcon: {
        position: 'absolute',
        right: 16,
    },
    currencyPrefix: {
        position: 'absolute',
        right: 16,
        fontSize: 18,
        color: '#666',
        fontWeight: '600',
    },
    primaryButton: {
        backgroundColor: COLORS.primaryBtn,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
        width: '100%',
    },
    disabledButton: {
        backgroundColor: '#ccc',
        shadowOpacity: 0,
    },
    primaryButtonText: {
        color: COLORS.primaryBtnText,
        fontSize: 16,
        fontWeight: 'bold',
    },
    footer: {
        marginTop: 'auto',
        width: '100%',
    },
    // Reuse Calendar Modal Styles for Picker
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    calendarContainer: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        elevation: 10,
        maxHeight: '70%',
    },
    calendarHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    calendarTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    yearItem: {
        paddingVertical: 14,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    yearItemActive: {
        backgroundColor: '#f9f9f9',
    },
    yearText: {
        fontSize: 16,
        color: '#333',
    },
    yearTextActive: {
        color: '#000',
        fontWeight: 'bold',
    },
});

export default FinancialWizardScreen;
