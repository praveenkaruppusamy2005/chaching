import React, { useState, useRef, useEffect, useMemo } from 'react';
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
    Modal,
    Vibration,
    LayoutAnimation,
    Platform,
    UIManager
} from 'react-native';
import Slider from '@react-native-community/slider';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get('window');

// Premium Fintech Palette
const COLORS = {
    background: '#F8FAFC', // Slate 50
    surface: '#FFFFFF',
    primary: '#0F172A',   // Slate 900 (Deep Blue/Black)
    accent: '#3B82F6',    // Blue 500
    accentLight: '#EFF6FF', // Blue 50
    secondary: '#64748B', // Slate 500
    text: '#1E293B',      // Slate 800
    border: '#E2E8F0',    // Slate 200
    success: '#10B981',   // Emerald 500
    danger: '#EF4444',    // Red 500

    // Investment Specific Colors (Postal/Muted Tones)
    fd: '#14B8A6',        // Teal
    gold: '#F59E0B',      // Amber
    mf: '#6366F1',        // Indigo
    bonds: '#0EA5E9',     // Sky
    chit: '#EC4899',      // Pink
};

const INVESTMENTS = {
    fd: {
        id: 'fd',
        name: 'Fixed Deposit',
        metaphor: 'Clay Pot',
        sub: 'Guaranteed Safety',
        icon: 'bank-outline',
        rate: 0.065,
        risk: 'Low',
        color: COLORS.fd,
        desc: 'Safe and predictable. Good for short-term goals, but barely beats inflation.',
        pros: ['Guaranteed Returns', 'Insured up to ₹5L', 'High Liquidity'],
        cons: ['Taxed at Slab Rate', 'Low Real Returns']
    },
    gold: {
        id: 'gold',
        name: 'Gold (SGB)',
        metaphor: 'Iron Chest',
        sub: 'Inflation Hedge',
        icon: 'gold',
        rate: 0.11,
        risk: 'Medium',
        color: COLORS.gold,
        desc: 'A traditional hedge against inflation. Sovereign Gold Bonds pay extra interest.',
        pros: ['Inflation Beating', '2.5% Extra Interest', 'No Theft Risk'],
        cons: ['8 Year Lock-in', 'Price Fluctuation']
    },
    mf: {
        id: 'mf',
        name: 'Mutual Funds',
        metaphor: 'Fruit Tree',
        sub: 'High Growth',
        icon: 'chart-tree',
        rate: 0.13,
        risk: 'High',
        color: COLORS.mf,
        desc: 'Volatile in the short term, but historically the best wealth creator over 10+ years.',
        pros: ['12-15% Hist. Return', 'Compound Growth', 'Professional Mgmt'],
        cons: ['Market Volatility', 'Not Guaranteed']
    },
    bonds: {
        id: 'bonds',
        name: 'Govt Bonds',
        metaphor: 'Govt Warehouse',
        sub: 'Sovereign Guarantee',
        icon: 'shield-star-outline',
        rate: 0.071,
        risk: 'Zero',
        color: COLORS.bonds,
        desc: 'Lending to the Government. The safest possible investment in India.',
        pros: ['100% Safe', 'Regular Income', 'Zero Default Risk'],
        cons: ['Long Lock-in', 'Moderate Returns']
    },
    chit: {
        id: 'chit',
        name: 'Chit Funds',
        metaphor: 'Community Well',
        sub: 'Community Pot',
        icon: 'account-group-outline',
        rate: 0.05,
        risk: 'High',
        color: COLORS.chit,
        desc: 'Community-based saving/borrowing. Good for emergencies, risky for saving.',
        pros: ['Easy Credit Access', 'No Paperwork', 'Community Trust'],
        cons: ['High Fraud Risk', 'Low Saver Returns']
    },
};

const InvestmentSimulationScreen = ({ onBack }) => {
    const [monthlySavings, setMonthlySavings] = useState(5000);
    const [years, setYears] = useState(5);
    const [selectedItems, setSelectedItems] = useState(new Set());
    const [detailsModal, setDetailsModal] = useState(null);
    const [compareModal, setCompareModal] = useState(false);

    // Calculate Values
    const results = useMemo(() => {
        const data = {};
        let maxVal = 0;

        Object.values(INVESTMENTS).forEach(inv => {
            let fv = 0;
            const annual = monthlySavings * 12;
            // Simplified Compound Interest for SIP-like flow
            // FV = P * ({[1+i]^n - 1} / i) * (1+i)
            const i = inv.rate / 12;
            const n = years * 12;
            fv = monthlySavings * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);

            data[inv.id] = Math.round(fv);
            if (data[inv.id] > maxVal) maxVal = data[inv.id];
        });
        return { data, maxVal };
    }, [monthlySavings, years]);

    const handleSliderChange = (val, setter) => {
        setter(val);
        // Haptic feedback only on significant steps or debounced could be better, 
        // but for now simple vibration on release or change is okay.
        // Vibration.vibrate(10); // Too frequent, maybe just on release?
    };

    const toggleSelection = (id) => {
        const next = new Set(selectedItems);
        if (next.has(id)) next.delete(id);
        else {
            if (next.size >= 3) return; // Max 3
            next.add(id);
        }
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setSelectedItems(next);
    };

    const formatCurrency = (val) => {
        if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
        if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
        return `₹${val.toLocaleString('en-IN')}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Investment Simulator</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Inputs Card */}
                <View style={styles.card}>
                    <View style={styles.inputRow}>
                        <View>
                            <Text style={styles.inputLabel}>Monthly Investment</Text>
                            <Text style={styles.inputValue}>₹{monthlySavings.toLocaleString('en-IN')}</Text>
                        </View>
                        <MaterialCommunityIcons name="wallet-outline" size={32} color={COLORS.accent} />
                    </View>
                    <Slider
                        style={styles.slider}
                        minimumValue={500}
                        maximumValue={50000}
                        step={500}
                        value={monthlySavings}
                        onValueChange={(v) => handleSliderChange(v, setMonthlySavings)}
                        minimumTrackTintColor={COLORS.accent}
                        maximumTrackTintColor={COLORS.border}
                        thumbTintColor={COLORS.accent}
                    />

                    <View style={[styles.inputRow, { marginTop: 24 }]}>
                        <View>
                            <Text style={styles.inputLabel}>Time Period</Text>
                            <Text style={styles.inputValue}>{years} Years</Text>
                        </View>
                        <MaterialCommunityIcons name="clock-time-four-outline" size={32} color={COLORS.accent} />
                    </View>
                    <Slider
                        style={styles.slider}
                        minimumValue={1}
                        maximumValue={30}
                        step={1}
                        value={years}
                        onValueChange={(v) => handleSliderChange(v, setYears)}
                        minimumTrackTintColor={COLORS.accent}
                        maximumTrackTintColor={COLORS.border}
                        thumbTintColor={COLORS.accent}
                    />
                </View>

                {/* Results Section */}
                <Text style={styles.sectionTitle}>Projected Wealth</Text>

                {Object.values(INVESTMENTS).map((inv) => {
                    const value = results.data[inv.id];
                    const percent = (value / results.maxVal) * 100;
                    const isSelected = selectedItems.has(inv.id);

                    return (
                        <TouchableOpacity
                            key={inv.id}
                            style={[styles.invCard, isSelected && styles.invCardSelected]}
                            onPress={() => toggleSelection(inv.id)}
                            onLongPress={() => setDetailsModal(inv)}
                            activeOpacity={0.9}
                        >
                            <View style={styles.invHeader}>
                                <View style={[styles.iconBox, { backgroundColor: `${inv.color}15` }]}>
                                    <MaterialCommunityIcons name={inv.icon} size={24} color={inv.color} />
                                </View>
                                <View style={{ flex: 1, paddingHorizontal: 12 }}>
                                    <Text style={styles.invName}>{inv.name}</Text>
                                    <Text style={styles.invMetaphor}>{inv.metaphor}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.invValue}>{formatCurrency(value)}</Text>
                                    <Text style={[styles.invRate, { color: inv.color }]}>{inv.rate * 100}% Return</Text>
                                </View>
                            </View>

                            {/* Animated Bar */}
                            <View style={styles.barTrack}>
                                <View style={[styles.barFill, { width: `${Math.max(percent, 5)}%`, backgroundColor: inv.color }]} />
                            </View>

                            <View style={styles.invFooter}>
                                <TouchableOpacity onPress={() => setDetailsModal(inv)}>
                                    <Text style={styles.detailsLink}>View Details</Text>
                                </TouchableOpacity>
                                {isSelected ? (
                                    <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.accent} />
                                ) : (
                                    <View style={styles.radioCircle} />
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}

            </ScrollView>

            {/* Compare FAB */}
            {selectedItems.size >= 2 && (
                <View style={styles.fabContainer}>
                    <TouchableOpacity style={styles.fab} onPress={() => setCompareModal(true)}>
                        <MaterialCommunityIcons name="scale-balance" size={24} color={COLORS.surface} />
                        <Text style={styles.fabText}>Compare ({selectedItems.size})</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Details Modal */}
            <Modal visible={!!detailsModal} transparent animationType="slide" onRequestClose={() => setDetailsModal(null)}>
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.modalBackdrop} onPress={() => setDetailsModal(null)} />
                    <View style={styles.modalCard}>
                        {detailsModal && (
                            <>
                                <View style={styles.modalHandle} />
                                <View style={styles.modalHeader}>
                                    <View style={[styles.modalIcon, { backgroundColor: detailsModal.color }]}>
                                        <MaterialCommunityIcons name={detailsModal.icon} size={32} color="#FFF" />
                                    </View>
                                    <Text style={styles.modalTitle}>{detailsModal.name}</Text>
                                    <Text style={styles.modalSubtitle}>{detailsModal.metaphor} • {detailsModal.risk} Risk</Text>
                                </View>

                                <ScrollView showsVerticalScrollIndicator={false}>
                                    <Text style={styles.modalDesc}>{detailsModal.desc}</Text>

                                    <View style={styles.prosConsContainer}>
                                        <View style={styles.prosBox}>
                                            <Text style={[styles.sectionHeader, { color: COLORS.success, fontSize: 14 }]}>✓ PROS</Text>
                                            {detailsModal.pros.map((p, i) => (
                                                <Text key={i} style={styles.listItem}>• {p}</Text>
                                            ))}
                                        </View>
                                        <View style={styles.consBox}>
                                            <Text style={[styles.sectionHeader, { color: COLORS.danger, fontSize: 14 }]}>✗ CONS</Text>
                                            {detailsModal.cons.map((c, i) => (
                                                <Text key={i} style={styles.listItem}>• {c}</Text>
                                            ))}
                                        </View>
                                    </View>

                                    <TouchableOpacity style={styles.closeBtn} onPress={() => setDetailsModal(null)}>
                                        <Text style={styles.closeBtnText}>Close</Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Comparison Modal */}
            <Modal visible={compareModal} transparent animationType="slide" onRequestClose={() => setCompareModal(false)}>
                <View style={[styles.modalOverlay, { justifyContent: 'flex-end' }]}>
                    <TouchableOpacity style={styles.modalBackdrop} onPress={() => setCompareModal(false)} />
                    <View style={[styles.modalCard, { height: '85%' }]}>
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Comparison</Text>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.compareTable}>
                                {/* Header Row */}
                                <View style={styles.compareColFirst}>
                                    <Text style={styles.compareCellHeader}>Feature</Text>
                                    <Text style={styles.compareCellLabel}>Risk</Text>
                                    <Text style={styles.compareCellLabel}>Return Rate</Text>
                                    <Text style={styles.compareCellLabel}>Total Value</Text>
                                    <Text style={styles.compareCellLabel}>Lock-in</Text>
                                </View>

                                {Array.from(selectedItems).map((id) => {
                                    const inv = INVESTMENTS[id];
                                    const val = results.data[id];
                                    return (
                                        <View key={id} style={styles.compareCol}>
                                            <View style={[styles.compareHeaderBox, { borderTopColor: inv.color }]}>
                                                <MaterialCommunityIcons name={inv.icon} size={24} color={inv.color} />
                                                <Text style={styles.compareColTitle}>{inv.name}</Text>
                                            </View>
                                            <Text style={styles.compareCell}>{inv.risk}</Text>
                                            <Text style={[styles.compareCell, { color: COLORS.success, fontWeight: '700' }]}>{(inv.rate * 100).toFixed(1)}%</Text>
                                            <Text style={[styles.compareCell, { fontWeight: '700' }]}>{formatCurrency(val)}</Text>
                                            <Text style={styles.compareCell}>{inv.id === 'fd' ? 'None' : inv.id === 'gold' ? '8 Yrs' : 'Varies'}</Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </ScrollView>

                        <TouchableOpacity style={styles.closeBtn} onPress={() => setCompareModal(false)}>
                            <Text style={styles.closeBtnText}>Close Comparison</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    scrollContent: { padding: 20, paddingBottom: 100 },

    // Header
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },

    // Card
    card: { backgroundColor: COLORS.surface, borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    inputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    inputLabel: { fontSize: 14, color: COLORS.secondary, marginBottom: 4 },
    inputValue: { fontSize: 24, fontWeight: '700', color: COLORS.primary },
    slider: { width: '100%', height: 40 },

    sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },

    // Inv Card
    invCard: { backgroundColor: COLORS.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
    invCardSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentLight },
    invHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    iconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    invName: { fontSize: 16, fontWeight: '700', color: COLORS.text },
    invMetaphor: { fontSize: 12, color: COLORS.secondary },
    invValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
    invRate: { fontSize: 12, fontWeight: '600' },
    barTrack: { height: 8, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden', marginBottom: 12 },
    barFill: { height: '100%', borderRadius: 4 },
    invFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    detailsLink: { fontSize: 13, color: COLORS.accent, fontWeight: '600' },
    radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.border },

    // FAB
    fabContainer: { position: 'absolute', bottom: 50, width: '100%', alignItems: 'center' },
    fab: { flexDirection: 'row', backgroundColor: COLORS.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 30, alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
    fabText: { color: COLORS.surface, fontWeight: '700', marginLeft: 8, fontSize: 16 },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end' },
    modalBackdrop: { ...StyleSheet.absoluteFillObject },
    modalCard: { backgroundColor: COLORS.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '80%' },
    modalHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 24 },
    modalHeader: { alignItems: 'center', marginBottom: 24 },
    modalIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    modalTitle: { fontSize: 24, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
    modalSubtitle: { fontSize: 14, color: COLORS.secondary, fontWeight: '600' },
    modalDesc: { fontSize: 15, color: COLORS.text, lineHeight: 24, textAlign: 'center', marginBottom: 24 },
    prosConsContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    prosBox: { flex: 1, backgroundColor: '#F0FDF4', padding: 12, borderRadius: 16 },
    consBox: { flex: 1, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 16 },
    listItem: { fontSize: 12, color: COLORS.text, marginBottom: 4, lineHeight: 16 },
    closeBtn: { backgroundColor: COLORS.background, padding: 16, borderRadius: 16, alignItems: 'center' },
    closeBtnText: { color: COLORS.text, fontWeight: '700' },

    // Comparison Table
    compareTable: { flexDirection: 'row', marginBottom: 24 },
    compareColFirst: { width: 100, paddingRight: 10, justifyContent: 'space-between', paddingVertical: 10 },
    compareCol: { width: 120, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderLeftWidth: 1, borderColor: COLORS.border },
    compareHeaderBox: { alignItems: 'center', borderTopWidth: 4, paddingTop: 10, width: '100%' },
    compareColTitle: { fontSize: 14, fontWeight: '700', color: COLORS.primary, marginTop: 8, textAlign: 'center' },
    compareCellHeader: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
    compareCellLabel: { fontSize: 12, color: COLORS.secondary, paddingVertical: 12 },
    compareCell: { fontSize: 14, color: COLORS.text, paddingVertical: 12, fontWeight: '500' }
});

export default InvestmentSimulationScreen;
