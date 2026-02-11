import React, { useRef, useEffect } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    StatusBar,
    ScrollView,
    Dimensions,
    Animated,
    Vibration,
    Image,
    Linking,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { formatCurrency, formatPercentage, calculateEMI } from '../utils/loanEligibilityEngine';
import { useState } from 'react';

const { width, height } = Dimensions.get('window');

// Premium Color Palette
const COLORS = {
    background: '#F2F2F7',
    white: '#FFFFFF',
    text: '#000000',
    subText: '#8E8E93',
    divider: '#E5E5EA',
    success: '#34C759',
    successLight: '#E8F5E9',
    warning: '#FF9500',
    warningLight: '#FFF3E0',
    error: '#FF3B30',
    errorLight: '#FFEBEE',
    primary: '#007AFF',
    cardShadow: '#000000',
};

// Bank recommendations based on eligibility
const BANK_RECOMMENDATIONS = {
    ELIGIBLE: [
        { id: 'sbi', name: 'State Bank of India', rate: '10.5%', logo: 'https://logo.clearbit.com/sbi.co.in' },
        { id: 'hdfc', name: 'HDFC Bank', rate: '10.75%', logo: 'https://logo.clearbit.com/hdfcbank.com' },
        { id: 'icici', name: 'ICICI Bank', rate: '10.85%', logo: 'https://logo.clearbit.com/icicibank.com' },
    ],
    BORDERLINE: [
        { id: 'axis', name: 'Axis Bank', rate: '11.5%', logo: 'https://logo.clearbit.com/axisbank.com' },
        { id: 'kotak', name: 'Kotak Mahindra', rate: '11.75%', logo: 'https://logo.clearbit.com/kotak.com' },
        { id: 'idfc', name: 'IDFC First Bank', rate: '12.0%', logo: 'https://logo.clearbit.com/idfcfirstbank.com' },
    ],
    REJECT: [
        { id: 'bajaj', name: 'Bajaj Finserv', rate: '13.5%', logo: 'https://logo.clearbit.com/bajajfinserv.in' },
        { id: 'tata', name: 'Tata Capital', rate: '14.0%', logo: 'https://logo.clearbit.com/tatacapital.com' },
        { id: 'fullerton', name: 'Fullerton India', rate: '14.5%', logo: 'https://logo.clearbit.com/fullertonindia.com' },
    ],
};

const BankLogo = ({ uri, size = 40, style }) => {
    const [error, setError] = useState(false);

    if (error || !uri) {
        return (
            <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6', borderRadius: size / 2 }, style]}>
                <MaterialCommunityIcons name="bank" size={size * 0.6} color="#6B7280" />
            </View>
        );
    }

    return (
        <Image
            source={{ uri }}
            style={[{ width: size, height: size, resizeMode: 'contain', borderRadius: size / 2 }, style]}
            onError={() => setError(true)}
        />
    );
};

const LoanEligibilityResultScreen = ({ result, inputData, onCheckAgain, onBack, t }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(50)).current;
    const arrowBounce = useRef(new Animated.Value(0)).current;
    const scrollViewRef = useRef(null);

    const getStatusConfig = () => {
        switch (result.status) {
            case 'ELIGIBLE':
                return {
                    color: COLORS.success,
                    bgColor: COLORS.successLight,
                    gradientColors: ['#34C759', '#28A745'],
                    icon: 'check-circle',
                    label: t?.approved || 'APPROVED',
                    title: t?.congrats || 'Congratulations!',
                    subtitle: t?.congratsQualify || 'Your loan is pre-approved.',
                };
            case 'BORDERLINE':
                return {
                    color: COLORS.warning,
                    bgColor: COLORS.warningLight,
                    gradientColors: ['#FF9500', '#FF8C00'],
                    icon: 'alert-circle',
                    label: t?.review || 'REVIEW NEEDED',
                    title: t?.borderline || 'Almost There',
                    subtitle: t?.mayQualify || 'Adjustments needed for approval.',
                };
            case 'REJECT':
                return {
                    color: COLORS.error,
                    bgColor: COLORS.errorLight,
                    gradientColors: ['#FF3B30', '#DC3545'],
                    icon: 'close-circle',
                    label: t?.declined || 'NOT ELIGIBLE',
                    title: t?.notEligible || 'Not Eligible',
                    subtitle: t?.exceedsCapacity || 'Exceeds safe borrowing limits.',
                };
            default:
                return {
                    color: COLORS.subText,
                    bgColor: '#F3F4F6',
                    gradientColors: ['#8E8E93', '#6B7280'],
                    icon: 'help-circle',
                    label: 'UNKNOWN',
                    title: 'Unknown Status',
                    subtitle: '',
                };
        }
    };

    const config = getStatusConfig();
    const banks = BANK_RECOMMENDATIONS[result.status] || BANK_RECOMMENDATIONS.REJECT;

    useEffect(() => {
        Vibration.vibrate(50);
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.spring(slideUpAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true })
        ]).start();

        // Bouncing arrow animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(arrowBounce, {
                    toValue: 10,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(arrowBounce, {
                    toValue: 0,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Pulse animation for Apply button
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.05,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const pulseAnim = useRef(new Animated.Value(1)).current;

    // specific simple progress bar component
    const ProgressBar = ({ percentage, color }) => (
        <View style={{ height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, marginTop: 8, overflow: 'hidden' }}>
            <View style={{
                width: `${Math.min(Math.max(percentage * 100, 0), 100)}%`,
                height: '100%',
                backgroundColor: color,
                borderRadius: 3
            }} />
        </View>
    );

    // Calculate alternative loan details
    const alternativeLoanAmount = result.maxLoan > 0 ? result.maxLoan : 0;
    const alternativeEMI = alternativeLoanAmount > 0
        ? calculateEMI(alternativeLoanAmount, inputData.tenure, inputData.interestRate / 100)
        : 0;

    const handleBankApply = (bank) => {
        const bankUrls = {
            'sbi': 'https://www.onlinesbi.sbi/personal-banking/loans/home-loan',
            'hdfc': 'https://www.hdfcbank.com/personal/borrow/popular-loans/personal-loan',
            'icici': 'https://www.icicibank.com/personal-banking/loans/personal-loan',
            'axis': 'https://www.axisbank.com/retail/loans/personal-loan',
            'kotak': 'https://www.kotak.com/en/personal-banking/loans/personal-loan.html',
            'idfc': 'https://www.idfcfirstbank.com/personal-banking/loans/personal-loan',
            'bajaj': 'https://www.bajajfinserv.in/personal-loan',
            'tata': 'https://www.tatacapital.com/personal-loan.htm',
            'fullerton': 'https://www.fullertonindia.com/personal-loan.aspx',
        };

        const url = bankUrls[bank.id] || 'https://www.google.com/search?q=' + encodeURIComponent(bank.name + ' personal loan');
        Linking.openURL(url);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t?.loanResult || 'Loan Result'}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] }}>

                    {/* Status Card */}
                    <View style={styles.statusCardContainer}>
                        <View style={[styles.statusCardGradient, { backgroundColor: config.color }]}>
                            {/* Decorative Elements for premium feel */}
                            <View style={styles.decorativeCircle1} />
                            <View style={styles.decorativeCircle2} />

                            <View style={styles.statusIconContainer}>
                                <MaterialCommunityIcons name={config.icon} size={56} color={COLORS.white} />
                            </View>
                            <Text style={styles.statusLabel}>{config.label}</Text>
                            <Text style={styles.statusTitle}>{config.title}</Text>
                            <Text style={styles.statusSubtitle}>{config.subtitle}</Text>
                        </View>

                        {/* Scroll Indicator Arrow */}
                        <Animated.View style={[styles.scrollIndicator, { transform: [{ translateY: arrowBounce }] }]}>
                            <MaterialCommunityIcons name="chevron-down" size={32} color={COLORS.white} />
                        </Animated.View>
                    </View>

                    {/* Eligibility Breakdown Card */}
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <MaterialCommunityIcons name="clipboard-text-outline" size={24} color={config.color} />
                            <Text style={styles.cardTitle}>Eligibility Breakdown</Text>
                        </View>

                        {/* Reason */}
                        <View style={styles.breakdownItem}>
                            <MaterialCommunityIcons
                                name="information-outline"
                                size={24}
                                color={config.color}
                            />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.breakdownLabel}>Reason</Text>
                                <Text style={styles.breakdownValue}>{result.reason}</Text>
                            </View>
                        </View>

                        {/* Surplus Income */}
                        <View style={styles.breakdownItem}>
                            <MaterialCommunityIcons
                                name={result.surplus > 0 ? "check-circle" : "close-circle"}
                                size={24}
                                color={result.surplus > 0 ? COLORS.success : COLORS.error}
                            />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.breakdownLabel}>Surplus Income</Text>
                                <Text style={styles.breakdownValue}>{formatCurrency(result.surplus)}/month</Text>
                            </View>
                        </View>

                        {/* DTI Ratio */}
                        {result.dti > 0 && (
                            <View style={styles.breakdownItem}>
                                <MaterialCommunityIcons
                                    name={result.dti <= 0.5 ? "check-circle" : "close-circle"}
                                    size={24}
                                    color={result.dti <= 0.5 ? COLORS.success : COLORS.error}
                                />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={styles.breakdownLabel}>Debt-to-Income Ratio</Text>
                                        <Text style={[styles.breakdownValue, { fontSize: 14 }]}>
                                            {formatPercentage(result.dti)}
                                        </Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Text style={{ fontSize: 12, color: COLORS.subText }}>
                                            Safe Limit: 50%
                                        </Text>
                                    </View>
                                    <ProgressBar percentage={result.dti} color={result.dti <= 0.5 ? COLORS.success : COLORS.error} />
                                </View>
                            </View>
                        )}

                        {/* EMI Capacity */}
                        {result.emiMax > 0 && (
                            <View style={[styles.breakdownItem, { borderBottomWidth: 0 }]}>
                                <MaterialCommunityIcons
                                    name={result.emiLoan <= result.emiMax ? "check-circle" : "close-circle"}
                                    size={24}
                                    color={result.emiLoan <= result.emiMax ? COLORS.success : COLORS.error}
                                />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={styles.breakdownLabel}>EMI Capacity Usage</Text>
                                        <Text style={[styles.breakdownValue, { fontSize: 14 }]}>
                                            {formatCurrency(result.emiLoan)} / {formatCurrency(result.emiMax)}
                                        </Text>
                                    </View>
                                    <ProgressBar
                                        percentage={result.emiLoan / (result.emiMax || 1)}
                                        color={result.emiLoan <= result.emiMax ? COLORS.success : COLORS.error}
                                    />
                                </View>
                            </View>
                        )}
                    </View>

                    {/* Alternative Suggestions Card (for REJECT/BORDERLINE) */}
                    {(result.status === 'REJECT' || result.status === 'BORDERLINE') && alternativeLoanAmount > 0 && (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <MaterialCommunityIcons name="lightbulb-on-outline" size={24} color={COLORS.warning} />
                                <Text style={styles.cardTitle}>Alternative Suggestion</Text>
                            </View>

                            <View style={styles.alternativeBox}>
                                <Text style={styles.alternativeLabel}>You can safely borrow</Text>
                                <Text style={styles.alternativeAmount}>{formatCurrency(alternativeLoanAmount)}</Text>
                                <Text style={styles.alternativeEMI}>
                                    EMI: {formatCurrency(alternativeEMI)}/month for {inputData.tenure} months
                                </Text>
                            </View>

                            <Text style={styles.recommendationText}>{result.recommendation}</Text>
                        </View>
                    )}

                    {/* Recommendation for ELIGIBLE */}
                    {result.status === 'ELIGIBLE' && (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <MaterialCommunityIcons name="thumb-up-outline" size={24} color={COLORS.success} />
                                <Text style={styles.cardTitle}>Recommendation</Text>
                            </View>
                            <Text style={styles.recommendationText}>{result.recommendation}</Text>
                        </View>
                    )}

                    {/* Bank Recommendations Card */}
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <MaterialCommunityIcons name="bank-outline" size={24} color={COLORS.primary} />
                            <Text style={styles.cardTitle}>
                                {result.status === 'ELIGIBLE' ? 'Recommended Banks' : 'Alternative Lenders'}
                            </Text>
                        </View>
                        <Text style={styles.cardSubtitle}>
                            {result.status === 'ELIGIBLE'
                                ? 'Apply with these trusted banks'
                                : 'These lenders may consider your application'}
                        </Text>

                        {banks.map((bank, index) => (
                            <View key={bank.id} style={[styles.bankItem, index === banks.length - 1 && { borderBottomWidth: 0 }]}>
                                <BankLogo uri={bank.logo} size={48} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.bankName}>{bank.name}</Text>
                                    <Text style={styles.bankRate}>Interest Rate: {bank.rate}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.applyButton}
                                    onPress={() => handleBankApply(bank)}
                                >
                                    <Text style={styles.applyButtonText}>Apply</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.white} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.button, styles.secondaryButton]}
                            onPress={onCheckAgain}
                        >
                            <MaterialCommunityIcons name="calculator" size={20} color={COLORS.text} />
                            <Text style={styles.secondaryButtonText}>Check Again</Text>
                        </TouchableOpacity>

                        {result.status === 'ELIGIBLE' && (
                            <Animated.View style={{ flex: 1, transform: [{ scale: pulseAnim }] }}>
                                <TouchableOpacity
                                    style={[styles.button, styles.primaryButton]}
                                    onPress={() => handleBankApply(banks[0])}
                                >
                                    <Text style={styles.primaryButtonText}>Apply Now</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.white} />
                                </TouchableOpacity>
                            </Animated.View>
                        )}
                    </View>

                    <View style={{ height: 40 }} />
                </Animated.View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 16,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        elevation: 2,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        letterSpacing: 0.5,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40,
    },
    statusCardContainer: {
        marginBottom: 24,
        position: 'relative',
    },
    statusCardGradient: {
        borderRadius: 32,
        paddingVertical: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
        shadowColor: COLORS.cardShadow,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 16,
        overflow: 'hidden', // Ensure decorative circles clip
        position: 'relative',
    },
    // Decorative circles for "premium" feel without gradient lib
    decorativeCircle1: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -30,
        left: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    statusIconContainer: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    statusLabel: {
        fontSize: 13,
        fontWeight: '900',
        letterSpacing: 2,
        marginBottom: 8,
        color: 'rgba(255,255,255,0.9)',
        textTransform: 'uppercase',
    },
    statusTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.white,
        marginBottom: 8,
        textAlign: 'center',
    },
    statusSubtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.95)',
        textAlign: 'center',
        maxWidth: '85%',
        lineHeight: 22,
    },
    scrollIndicator: {
        position: 'absolute',
        bottom: -14, // Hangs slightly over the bottom
        alignSelf: 'center',
        backgroundColor: COLORS.white,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
        zIndex: 10,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        shadowColor: "rgba(0,0,0,0.05)",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 24,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.03)',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingBottom: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginLeft: 12,
        letterSpacing: 0.3,
    },
    cardSubtitle: {
        fontSize: 14,
        color: COLORS.subText,
        marginBottom: 20,
        marginTop: -10,
        lineHeight: 20,
    },
    breakdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    breakdownLabel: {
        fontSize: 14,
        color: COLORS.subText,
        marginBottom: 2,
    },
    breakdownValue: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    alternativeBox: {
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 149, 0, 0.3)',
        backgroundColor: '#FFF8E1',
    },
    alternativeLabel: {
        fontSize: 13,
        color: '#B45309', // Darker orange/brown
        fontWeight: '600',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    alternativeAmount: {
        fontSize: 36,
        fontWeight: '800',
        color: '#D97706',
        marginBottom: 8,
    },
    alternativeEMI: {
        fontSize: 15,
        color: '#92400E',
        fontWeight: '500',
    },
    recommendationText: {
        fontSize: 16,
        color: '#374151',
        lineHeight: 26,
        fontWeight: '500',
    },
    bankItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginBottom: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    bankName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 2,
    },
    bankRate: {
        fontSize: 13,
        color: COLORS.success,
        fontWeight: '600',
        backgroundColor: '#DCFCE7', // Light green bg
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 4,
        overflow: 'hidden',
    },
    applyButton: {
        backgroundColor: COLORS.text, // Black button for contrast
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    applyButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '700',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 8,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18, // Taller buttons
        borderRadius: 20,
        gap: 10,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    secondaryButton: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    primaryButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    secondaryButtonText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default LoanEligibilityResultScreen;
