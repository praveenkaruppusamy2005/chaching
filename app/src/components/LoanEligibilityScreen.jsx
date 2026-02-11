import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    StatusBar,
    ScrollView,
    Dimensions
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'react-native';

// Mock Bank Data with Logos
const BANK_PROVIDERS = [
    { id: 'sbi', name: 'State Bank of India', logo: 'https://logo.clearbit.com/sbi.co.in' },
    { id: 'hdfc', name: 'HDFC Bank', logo: 'https://logo.clearbit.com/hdfcbank.com' },
    { id: 'icici', name: 'ICICI Bank', logo: 'https://logo.clearbit.com/icicibank.com' },
    { id: 'axis', name: 'Axis Bank', logo: 'https://logo.clearbit.com/axisbank.com' },
    { id: 'kotak', name: 'Kotak Mahindra', logo: 'https://logo.clearbit.com/kotak.com' },
    { id: 'other', name: 'Others', logo: 'https://cdn-icons-png.flaticon.com/512/1000/1000997.png' }, // Placeholder for 'Other'
];

const { width, height } = Dimensions.get('window');

const COLORS = {
    background: '#FFFFFF',
    text: '#1A1C1E',
    subText: '#666666',
    inputBorder: '#E0E2E5',
    inputBg: '#FFFFFF',
    primaryBtn: '#1A1C1E',
    primaryBtnText: '#FFFFFF',
    accentPurple: '#C084FC',
    accentBlue: '#60A5FA',
    accentPink: '#F472B6',
    infoCardBg: '#F3F4F6',
};

// Mesh Gradient Component
const GradientBlurCircle = ({ color, size, x, y, opacity }) => (
    <View style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: -1,
    }}>
        {Array.from({ length: 30 }).map((_, i) => {
            const currentSize = size - (i * (size / 30));
            return (
                <View
                    key={i}
                    style={{
                        position: 'absolute',
                        width: currentSize,
                        height: currentSize,
                        borderRadius: currentSize / 2,
                        backgroundColor: color,
                        opacity: 0.03 + (i * 0.002), // Layered opacity
                    }}
                />
            );
        })}
    </View>
);

const LoanEligibilityScreen = ({ onBack, onCheckEligibility, t }) => {
    const [income, setIncome] = useState('');
    const [expenses, setExpenses] = useState('');
    const [existingEMI, setExistingEMI] = useState('0');
    const [loanAmount, setLoanAmount] = useState('');
    const [interestRate, setInterestRate] = useState('');
    const [loanProvider, setLoanProvider] = useState(null); // Object {name, logo}
    const [customProviderName, setCustomProviderName] = useState('');
    const [showProviderDropdown, setShowProviderDropdown] = useState(false);
    const [tenure, setTenure] = useState('12');
    const [showTenureDropdown, setShowTenureDropdown] = useState(false);

    const tenureOptions = [6, 12, 24, 36, 48, 60];

    useEffect(() => {
        loadFinancialData();
    }, []);

    const loadFinancialData = async () => {
        try {
            const json = await AsyncStorage.getItem('user_profile');
            if (json) {
                const data = JSON.parse(json);
                if (data.financial) {
                    if (data.financial.income) setIncome(data.financial.income.toString());
                    if (data.financial.expense) setExpenses(data.financial.expense.toString());
                    if (data.financial.emi) setExistingEMI(data.financial.emi.toString());
                }
            }
        } catch (error) {
            console.error('Error loading financial data:', error);
        }
    };

    const handleCheckEligibility = () => {
        const incomeNum = parseFloat(income);
        const expensesNum = parseFloat(expenses);
        const existingEMINum = parseFloat(existingEMI) || 0; // Handle empty/NaN
        const loanAmountNum = parseFloat(loanAmount);

        if (!incomeNum || !expensesNum || !loanAmountNum) {
            alert('Please fill in all required fields');
            return;
        }

        if (incomeNum <= 0 || expensesNum < 0 || existingEMINum < 0 || loanAmountNum <= 0) {
            alert('Please enter valid positive amounts');
            return;
        }

        if (!loanProvider) {
            alert('Please select a loan provider');
            return;
        }

        if (loanProvider.id === 'other' && !customProviderName.trim()) {
            alert('Please enter the provider name');
            return;
        }

        processEligibilityCheck(incomeNum, expensesNum, existingEMINum, loanAmountNum);
    };

    const processEligibilityCheck = (incomeNum, expensesNum, existingEMINum, loanAmountNum) => {
        const tenureNum = parseInt(tenure);

        // Use custom name if 'other' is selected
        const finalProvider = loanProvider.id === 'other'
            ? { ...loanProvider, name: customProviderName }
            : loanProvider;

        onCheckEligibility({
            income: incomeNum,
            expenses: expensesNum,
            existingEMI: existingEMINum,
            loanAmount: loanAmountNum,
            tenure: tenureNum,
            interestRate: parseFloat(interestRate) || 0,
            provider: finalProvider,
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

            {/* Background Ambient Blurs */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color={COLORS.accentPurple} size={300} x={width} y={0} opacity={0.6} />
                <GradientBlurCircle color={COLORS.accentBlue} size={250} x={width - 50} y={80} opacity={0.5} />
                <GradientBlurCircle color={COLORS.accentPink} size={200} x={width - 100} y={-20} opacity={0.4} />
            </View>

            <SafeAreaView style={{ flex: 1 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onBack} style={styles.backButton}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>{t.checkLoanElig || 'Check Eligibility'}</Text>
                        <Text style={styles.headerSubtitle}>{t.loanEligible || 'Check if you qualify'}</Text>
                    </View>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]} // Added padding for Bottom Nav
                >
                    {/* Info Card */}
                    <View style={styles.infoCard}>
                        <View style={styles.infoIconBg}>
                            <MaterialCommunityIcons name="information-variant" size={24} color="#1A1C1E" />
                        </View>
                        <Text style={styles.infoText}>
                            {t.enterFinDetails || "Enter your financial details to check if you're eligible for a loan"}
                        </Text>
                    </View>

                    {/* Form Inputs */}
                    <View style={styles.formContainer}>
                        {/* Income Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.monthlyIncome || 'Monthly Income'} <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 25000"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={income}
                                onChangeText={setIncome}
                            />
                        </View>

                        {/* Expenses Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.monthlyExpenses || 'Monthly Expenses'} <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 10000"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={expenses}
                                onChangeText={setExpenses}
                            />
                        </View>

                        {/* Existing EMI Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.existingEmi || 'Existing EMI'} <Text style={styles.optional}>({t.optional || 'Optional'})</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 2000"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={existingEMI}
                                onChangeText={setExistingEMI}
                            />
                        </View>

                        {/* Loan Amount Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.loanAmountReq || 'Loan Amount Requested'} <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 100000"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={loanAmount}
                                onChangeText={setLoanAmount}
                            />
                        </View>

                        {/* Bank Provider Dropdown */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.loanProvider || 'Loan Provider'} <Text style={styles.required}>*</Text></Text>
                            <TouchableOpacity
                                style={styles.dropdownButton}
                                onPress={() => setShowProviderDropdown(!showProviderDropdown)}
                                activeOpacity={0.7}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                    {loanProvider ? (
                                        <>
                                            <Image source={{ uri: loanProvider.logo }} style={{ width: 24, height: 24, resizeMode: 'contain' }} />
                                            <Text style={styles.dropdownText}>{loanProvider.name}</Text>
                                        </>
                                    ) : (
                                        <Text style={[styles.dropdownText, { color: '#9CA3AF' }]}>{t.selectBank || 'Select Bank'}</Text>
                                    )}
                                </View>
                                <MaterialCommunityIcons
                                    name={showProviderDropdown ? 'chevron-up' : 'chevron-down'}
                                    size={24}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>

                            {showProviderDropdown && (
                                <View style={styles.dropdownList}>
                                    {BANK_PROVIDERS.map((bank) => (
                                        <TouchableOpacity
                                            key={bank.id}
                                            style={[
                                                styles.dropdownItem,
                                                loanProvider?.id === bank.id && styles.dropdownItemActive,
                                            ]}
                                            onPress={() => {
                                                setLoanProvider(bank);
                                                setShowProviderDropdown(false);
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                                <Image source={{ uri: bank.logo }} style={{ width: 30, height: 30, resizeMode: 'contain' }} />
                                                <Text
                                                    style={[
                                                        styles.dropdownItemText,
                                                        loanProvider?.id === bank.id && styles.dropdownItemTextActive,
                                                    ]}
                                                >
                                                    {bank.name}
                                                </Text>
                                            </View>
                                            {loanProvider?.id === bank.id && (
                                                <MaterialCommunityIcons name="check" size={18} color={COLORS.primaryBtn} />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Custom Provider Name Input (Visible only if 'Others' is selected) */}
                        {loanProvider?.id === 'other' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>{t.providerName || 'Provider Name'} <Text style={styles.required}>*</Text></Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter provider name"
                                    placeholderTextColor="#9CA3AF"
                                    value={customProviderName}
                                    onChangeText={setCustomProviderName}
                                />
                            </View>
                        )}

                        {/* Interest Rate Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.interestRate || 'Interest Rate (%)'} <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 10.5"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={interestRate}
                                onChangeText={setInterestRate}
                            />
                        </View>

                        {/* Tenure Selector */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t.loanTenure || 'Loan Tenure'} <Text style={styles.required}>*</Text></Text>
                            <TouchableOpacity
                                style={styles.dropdownButton}
                                onPress={() => setShowTenureDropdown(!showTenureDropdown)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.dropdownText}>{tenure} {t.months || 'months'}</Text>
                                <MaterialCommunityIcons
                                    name={showTenureDropdown ? 'chevron-up' : 'chevron-down'}
                                    size={24}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>

                            {showTenureDropdown && (
                                <View style={styles.dropdownList}>
                                    {tenureOptions.map((option) => (
                                        <TouchableOpacity
                                            key={option}
                                            style={[
                                                styles.dropdownItem,
                                                tenure === option.toString() && styles.dropdownItemActive,
                                            ]}
                                            onPress={() => {
                                                setTenure(option.toString());
                                                setShowTenureDropdown(false);
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            <Text
                                                style={[
                                                    styles.dropdownItemText,
                                                    tenure === option.toString() && styles.dropdownItemTextActive,
                                                ]}
                                            >
                                                {option} {t.months || 'months'}
                                            </Text>
                                            {tenure === option.toString() && (
                                                <MaterialCommunityIcons name="check" size={18} color={COLORS.primaryBtn} />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Check Eligibility Button */}
                        <TouchableOpacity
                            style={[styles.primaryButton, (!income || !expenses || !loanAmount) && styles.disabledButton]}
                            onPress={handleCheckEligibility}
                            disabled={!income || !expenses || !loanAmount}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.buttonText}>{t.checkElig || 'Check Eligibility'}</Text>
                            <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    // ... existing styles ...
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 24,
        width: '100%',
        alignItems: 'center',
        elevation: 10,
    },
    modalHeader: {
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 12,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: 16,
        color: '#4B5563',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 24,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    modalBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalBtnCancel: {
        backgroundColor: '#F3F4F6',
    },
    modalBtnTextCancel: {
        color: '#374151',
        fontWeight: '600',
        fontSize: 16,
    },
    modalBtnConfirm: {
        backgroundColor: '#EF4444',
    },
    modalBtnTextConfirm: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 16,
    },
    topBlurContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.6,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 50,
        paddingBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    headerSubtitle: {
        fontSize: 14,
        color: COLORS.subText,
        marginTop: 4,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.infoCardBg,
        borderRadius: 16,
        padding: 16,
        marginBottom: 32,
        alignItems: 'center',
    },
    infoIconBg: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: COLORS.subText,
        lineHeight: 20,
    },
    formContainer: {
        // Wrapper
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    required: {
        color: '#EF4444',
    },
    optional: {
        color: '#9CA3AF',
        fontSize: 14,
        fontWeight: '400',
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
    dropdownButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1.5,
        borderColor: COLORS.inputBorder,
    },
    dropdownText: {
        fontSize: 16,
        color: COLORS.text,
    },
    dropdownList: {
        marginTop: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    dropdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    dropdownItemActive: {
        backgroundColor: '#F3F4F6',
    },
    dropdownItemText: {
        fontSize: 16,
        color: COLORS.text,
    },
    dropdownItemTextActive: {
        color: COLORS.text,
        fontWeight: 'bold',
    },
    primaryButton: {
        flexDirection: 'row',
        backgroundColor: COLORS.primaryBtn,
        borderRadius: 12,
        paddingVertical: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
        gap: 8,
    },
    disabledButton: {
        backgroundColor: '#D1D5DB',
        shadowOpacity: 0,
        elevation: 0,
    },
    buttonText: {
        color: COLORS.primaryBtnText,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default LoanEligibilityScreen;
