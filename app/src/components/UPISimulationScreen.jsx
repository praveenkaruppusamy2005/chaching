import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    TextInput,
    ActivityIndicator,
    Alert,
    StatusBar,
    Image,
    Dimensions,
    ScrollView,
    Vibration,
    Animated
} from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// --- Constants & Config ---
const { width, height } = Dimensions.get('window');

const STEPS = {
    HOME: 'HOME',
    SCAN: 'SCAN',
    AMOUNT: 'AMOUNT',
    PIN: 'PIN',
    SUCCESS: 'SUCCESS',
};

// Color Palette - Premium Blue Theme
const COLORS = {
    primary: '#2563EB', // Vibrant Blue
    secondary: '#1E293B', // Slate 900
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#0F172A',
    subText: '#64748B',
    success: '#10B981',
    error: '#EF4444',
    border: '#E2E8F0',
    lightBlue: '#EFF6FF',
    darkOverlay: 'rgba(15, 23, 42, 0.9)',
};

// Personas with Colors for Initials
const PAYEE_PERSONAS = [
    { name: 'Saravana Stores', id: 'saravana@upi', color: '#EF4444', isBusiness: true },
    { name: 'A2B Sweets', id: 'a2b@upi', color: '#F59E0B', isBusiness: true },
    { name: 'Karthik Raja', id: 'karthik@upi', color: '#10B981', isBusiness: false },
    { name: 'Anitha S', id: 'anitha@upi', color: '#8B5CF6', isBusiness: false },
    { name: 'Lakshmi N', id: 'lakshmi@upi', color: '#EC4899', isBusiness: false },
    { name: 'Senthil K', id: 'senthil@upi', color: '#3B82F6', isBusiness: false },
    { name: 'Madurai Mess', id: 'mess@upi', color: '#F97316', isBusiness: true },
];

const Avatar = ({ name, color, size = 56, fontSize = 20 }) => (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}20` }]}>
        <Text style={[styles.avatarText, { color: color, fontSize }]}>{name.charAt(0)}</Text>
    </View>
);

const UPISimulationScreen = ({ onBack, t, route }) => {
    const [step, setStep] = useState(STEPS.HOME);
    const [amount, setAmount] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [payee, setPayee] = useState(PAYEE_PERSONAS[0]);

    // Camera
    const device = useCameraDevice('back');
    const [hasCamPermission, setHasCamPermission] = useState(false);
    const [camActive, setCamActive] = useState(false);

    useEffect(() => {
        if (route?.params?.initialStep) setStep(STEPS[route.params.initialStep] || STEPS.HOME);
        checkCameraPermission();
    }, [route]);

    useEffect(() => {
        setCamActive(step === STEPS.SCAN);
    }, [step]);

    const checkCameraPermission = async () => {
        const status = await Camera.requestCameraPermission();
        setHasCamPermission(status === 'granted');
    };

    const codeScanner = useCodeScanner({
        codeTypes: ['qr', 'ean-13'],
        onCodeScanned: (codes) => {
            if (codes.length > 0) {
                Vibration.vibrate();
                handleScannedData(codes[0].value);
            }
        }
    });

    const handleScannedData = (data) => {
        let newPayee = { name: 'Unknown Merchant', id: 'merchant@upi', color: '#64748B', isBusiness: true };
        if (data && data.startsWith('upi://')) {
            try {
                const params = new URLSearchParams(data.split('?')[1]);
                const pa = params.get('pa');
                const pn = params.get('pn');
                if (pa) newPayee = { name: pn || pa, id: pa, color: COLORS.primary, isBusiness: true };
            } catch (e) { }
        }
        setPayee(newPayee);
        nextStep(STEPS.AMOUNT);
    };

    const nextStep = (next, targetPayee) => {
        if (targetPayee) setPayee(targetPayee);
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setStep(next);
            if (next === STEPS.PIN) setPin('');
        }, 300);
    };

    // --- Renderers ---

    const renderHome = () => (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.iconButton}>
                    <MaterialCommunityIcons name="arrow-left" size={26} color={COLORS.text} />
                </TouchableOpacity>
                <Image source={{ uri: 'https://randomuser.me/api/portraits/men/1.jpg' }} style={styles.profilePic} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Hero Scanner */}
                <TouchableOpacity
                    style={styles.scanCard}
                    activeOpacity={0.9}
                    onPress={() => setStep(STEPS.SCAN)}
                >
                    <View style={styles.scanIconContainer}>
                        <MaterialCommunityIcons name="qrcode-scan" size={32} color={COLORS.white} />
                    </View>
                    <View>
                        <Text style={styles.scanTitle}>Scan any QR</Text>
                        <Text style={styles.scanSubtitle}>Pay at shops or send money</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.lightBlue} style={{ marginLeft: 'auto' }} />
                </TouchableOpacity>

                {/* Quick Actions */}
                <View style={styles.actionGrid}>
                    {[
                        { icon: 'contacts', label: 'To Contact', color: '#3B82F6' },
                        { icon: 'phone', label: 'To Number', color: '#8B5CF6' },
                        { icon: 'bank', label: 'To Bank', color: '#10B981' },
                        { icon: 'account-circle', label: 'Self Transfer', color: '#F59E0B' },
                    ].map((item, idx) => (
                        <TouchableOpacity key={idx} style={styles.actionItem}>
                            <View style={[styles.actionIcon, { backgroundColor: `${item.color}15` }]}>
                                <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
                            </View>
                            <Text style={styles.actionLabel}>{item.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* People */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>People</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarList}>
                        {PAYEE_PERSONAS.filter(p => !p.isBusiness).map((p, i) => (
                            <TouchableOpacity key={i} style={styles.personItem} onPress={() => nextStep(STEPS.AMOUNT, p)}>
                                <Avatar name={p.name} color={p.color} />
                                <Text style={styles.personName} numberOfLines={1}>{p.name.split(' ')[0]}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Businesses */}
                <View style={styles.section}>
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionHeader}>Businesses</Text>
                        <TouchableOpacity><Text style={styles.linkText}>Explore</Text></TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarList}>
                        {PAYEE_PERSONAS.filter(p => p.isBusiness).map((p, i) => (
                            <TouchableOpacity key={i} style={styles.personItem} onPress={() => nextStep(STEPS.AMOUNT, p)}>
                                <Avatar name={p.name} color={p.color} />
                                <Text style={styles.personName} numberOfLines={1}>{p.name.split(' ')[0]}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Bills */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Bills & Recharges</Text>
                    <View style={styles.billGrid}>
                        {[
                            { icon: 'cellphone', label: 'Mobile' },
                            { icon: 'lightbulb-on-outline', label: 'Electricity' },
                            { icon: 'television-classic', label: 'DTH' },
                            { icon: 'gas-cylinder', label: 'Gas Cyl' },
                        ].map((item, idx) => (
                            <TouchableOpacity key={idx} style={styles.billItem}>
                                <MaterialCommunityIcons name={item.icon} size={24} color={COLORS.subText} />
                                <Text style={styles.billLabel}>{item.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );

    const renderScan = () => (
        <View style={styles.fullScreenBlack}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {device && hasCamPermission ? (
                <Camera style={StyleSheet.absoluteFill} device={device} isActive={camActive} codeScanner={codeScanner} />
            ) : (
                <View style={styles.centerContent}>
                    <Text style={{ color: 'white' }}>No Camera Permission</Text>
                </View>
            )}

            {/* Overlays */}
            <SafeAreaView style={styles.scanOverlay}>
                <View style={styles.scanHeader}>
                    <TouchableOpacity onPress={() => { setStep(STEPS.HOME); setCamActive(false); }} style={styles.circleBtn}>
                        <MaterialCommunityIcons name="close" size={24} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.scanTitleText}>Scan QR Code</Text>
                    <TouchableOpacity style={styles.circleBtn}>
                        <MaterialCommunityIcons name="flash" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.scanFrameContainer}>
                    <View style={styles.scanCornerTL} />
                    <View style={styles.scanCornerTR} />
                    <View style={styles.scanCornerBL} />
                    <View style={styles.scanCornerBR} />
                    <View style={styles.scanLineAnim} />
                </View>

                <View style={styles.scanFooter}>
                    <TouchableOpacity style={styles.pillBtn}>
                        <MaterialCommunityIcons name="image" size={20} color="#FFF" />
                        <Text style={styles.pillBtnText}>Gallery</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleScannedData("upi://pay?pa=shop@upi&pn=Test Merchant")} style={{ marginTop: 16 }}>
                        <Text style={{ color: '#888', fontSize: 12 }}>(Tap to Simulate Scan)</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );

    const renderAmount = () => (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep(STEPS.HOME)} style={styles.iconButton}>
                    <MaterialCommunityIcons name="close" size={26} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <View style={styles.payeeInfo}>
                <Avatar name={payee.name} color={payee.color} size={72} fontSize={28} />
                <Text style={styles.payeeNameLarge}>{payee.name}</Text>
                <Text style={styles.payeeId}>{payee.id}</Text>
                <View style={styles.verifiedBadge}>
                    <MaterialCommunityIcons name="check-decagram" size={14} color={COLORS.success} />
                    <Text style={styles.verifiedText}>Verified Merchant</Text>
                </View>
            </View>

            <View style={styles.amountInputContainer}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                    style={styles.amountInput}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0"
                    placeholderTextColor="#CBD5E1"
                    keyboardType="numeric"
                    autoFocus
                />
            </View>

            <TextInput
                style={styles.noteInput}
                placeholder="Add a note (Optional)"
                placeholderTextColor={COLORS.subText}
            />

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.payBtn, !amount && styles.disabledBtn]}
                    disabled={!amount}
                    onPress={() => nextStep(STEPS.PIN)}
                >
                    <Text style={styles.payBtnText}>Proceed to Pay</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );

    const renderPin = () => (
        <View style={styles.fullScreenDark}>
            <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

            <View style={styles.pinHeader}>
                <View style={styles.pinRow}>
                    <Text style={styles.pinBank}>HDFC BANK</Text>
                    <Text style={styles.pinUpi}>{payee.id}</Text>
                </View>
                <View style={styles.pinDivider} />
                <View style={styles.pinRow}>
                    <Text style={styles.pinLabel}>Paying</Text>
                    <Text style={styles.pinAmount}>₹{amount}</Text>
                </View>
            </View>

            <View style={styles.pinCenter}>
                <Text style={styles.pinInstruction}>ENTER 4-DIGIT UPI PIN</Text>
                <View style={styles.dotsRow}>
                    {[1, 2, 3, 4].map((_, i) => (
                        <View key={i} style={[styles.dot, pin.length > i && styles.dotFilled]} />
                    ))}
                </View>
            </View>

            <View style={styles.numpad}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <TouchableOpacity key={n} style={styles.numKey} onPress={() => pin.length < 4 && setPin(pin + n)}>
                        <Text style={styles.numText}>{n}</Text>
                    </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.numKey} onPress={() => setPin(pin.slice(0, -1))}>
                    <MaterialCommunityIcons name="backspace-outline" size={28} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.numKey} onPress={() => pin.length < 4 && setPin(pin + '0')}>
                    <Text style={styles.numText}>0</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.numKey, styles.confirmKey]} onPress={() => pin.length === 4 && nextStep(STEPS.SUCCESS)}>
                    <MaterialCommunityIcons name="check" size={32} color="#FFF" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderSuccess = () => (
        <View style={styles.successContainer}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            <View style={styles.successCard}>
                <View style={styles.successIconBg}>
                    <MaterialCommunityIcons name="check" size={48} color={COLORS.white} />
                </View>
                <Text style={styles.successTitle}>Payment Successful!</Text>
                <Text style={styles.successAmount}>₹{amount}</Text>
                <Text style={styles.successSub}>Paid to {payee.name}</Text>

                <View style={styles.txnDetails}>
                    <View style={styles.txnRow}>
                        <Text style={styles.txnLabel}>Trans ID</Text>
                        <Text style={styles.txnValue}>T1293812039812</Text>
                    </View>
                    <View style={styles.txnRow}>
                        <Text style={styles.txnLabel}>Date</Text>
                        <Text style={styles.txnValue}>{new Date().toLocaleDateString()}</Text>
                    </View>
                </View>
            </View>

            <TouchableOpacity style={styles.doneBtn} onPress={onBack}>
                <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={{ flex: 1 }}>
            {loading && (
                <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            )}
            {step === STEPS.HOME && renderHome()}
            {step === STEPS.SCAN && renderScan()}
            {step === STEPS.AMOUNT && renderAmount()}
            {step === STEPS.PIN && renderPin()}
            {step === STEPS.SUCCESS && renderSuccess()}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    scrollContent: { paddingBottom: 40 },

    // Header
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
    iconButton: { padding: 8, borderRadius: 20, backgroundColor: COLORS.white },
    profilePic: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: COLORS.white },

    // Scan Card
    scanCard: {
        marginHorizontal: 20, backgroundColor: COLORS.primary, borderRadius: 24,
        padding: 20, flexDirection: 'row', alignItems: 'center', elevation: 8,
        shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }
    },
    scanIconContainer: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    scanTitle: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
    scanSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },

    // Actions
    actionGrid: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 30 },
    actionItem: { alignItems: 'center', width: 70 },
    actionIcon: { width: 50, height: 50, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    actionLabel: { fontSize: 11, color: COLORS.text, fontWeight: '600', textAlign: 'center' },

    // Sections
    section: { marginTop: 24, paddingHorizontal: 20 },
    sectionHeader: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
    sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    linkText: { color: COLORS.primary, fontWeight: '600' },
    avatarList: { gap: 16, paddingRight: 20 },
    personItem: { alignItems: 'center', width: 64 },
    avatar: { alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    avatarText: { fontWeight: '700' },
    personName: { fontSize: 12, color: COLORS.subText, fontWeight: '500' },

    // Bills
    billGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    billItem: {
        width: '48%', flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card,
        padding: 12, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border
    },
    billLabel: { marginLeft: 12, fontSize: 14, fontWeight: '600', color: COLORS.text },

    // Scan Screen
    fullScreenBlack: { flex: 1, backgroundColor: '#000' },
    scanOverlay: { flex: 1, justifyContent: 'space-between' },
    scanHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
    circleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    scanTitleText: { color: 'white', fontSize: 18, fontWeight: '600' },
    scanFrameContainer: { alignItems: 'center', justifyContent: 'center', height: 300 },
    scanCornerTL: { position: 'absolute', top: 0, left: 40, width: 40, height: 40, borderColor: COLORS.primary, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 16 },
    scanCornerTR: { position: 'absolute', top: 0, right: 40, width: 40, height: 40, borderColor: COLORS.primary, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 16 },
    scanCornerBL: { position: 'absolute', bottom: 0, left: 40, width: 40, height: 40, borderColor: COLORS.primary, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 16 },
    scanCornerBR: { position: 'absolute', bottom: 0, right: 40, width: 40, height: 40, borderColor: COLORS.primary, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 16 },
    scanLineAnim: { width: 250, height: 2, backgroundColor: COLORS.primary, opacity: 0.8 },
    scanFooter: { alignItems: 'center', paddingBottom: 40 },
    pillBtn: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30 },
    pillBtnText: { color: 'white', marginLeft: 8, fontWeight: '600' },
    centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Amount Screen
    payeeInfo: { alignItems: 'center', marginTop: 20 },
    payeeNameLarge: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginTop: 12 },
    payeeId: { fontSize: 14, color: COLORS.subText, marginTop: 2 },
    verifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
    verifiedText: { fontSize: 12, color: '#15803D', fontWeight: '600', marginLeft: 4 },
    amountInputContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 40 },
    currencySymbol: { fontSize: 32, color: COLORS.text, marginRight: 8, fontWeight: '600' },
    amountInput: { fontSize: 64, color: COLORS.text, fontWeight: '700', minWidth: 100, textAlign: 'center' },
    noteInput: { marginHorizontal: 40, marginTop: 20, padding: 12, backgroundColor: COLORS.lightBlue, borderRadius: 12, textAlign: 'center', fontSize: 16 },
    footer: { flex: 1, justifyContent: 'flex-end', padding: 24 },
    payBtn: { backgroundColor: COLORS.primary, borderRadius: 32, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    payBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700', marginRight: 8 },
    disabledBtn: { backgroundColor: '#E2E8F0', opacity: 0.7 },

    // PIN Screen
    fullScreenDark: { flex: 1, backgroundColor: '#0F172A' },
    pinHeader: { backgroundColor: '#1E293B', padding: 24, paddingBottom: 32 },
    pinRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    pinBank: { color: '#FFF', fontWeight: '700', fontSize: 16 },
    pinUpi: { color: '#94A3B8', fontSize: 14 },
    pinDivider: { height: 1, backgroundColor: '#334155', marginVertical: 16 },
    pinLabel: { color: '#94A3B8', fontSize: 14 },
    pinAmount: { color: '#FFF', fontSize: 20, fontWeight: '700' },
    pinCenter: { flex: 1, alignItems: 'center', paddingTop: 60 },
    pinInstruction: { color: '#F8FAFC', letterSpacing: 1.5, fontSize: 12, fontWeight: '600', marginBottom: 30 },
    dotsRow: { flexDirection: 'row', gap: 16 },
    dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: '#64748B' },
    dotFilled: { backgroundColor: '#FFF', borderColor: '#FFF' },
    numpad: { backgroundColor: '#1E293B', flexDirection: 'row', flexWrap: 'wrap' },
    numKey: { width: '33.3%', height: 72, alignItems: 'center', justifyContent: 'center', borderColor: '#334155', borderWidth: 0.5 },
    numText: { color: '#FFF', fontSize: 28, fontWeight: '400' },
    confirmKey: { backgroundColor: COLORS.primary },

    // Success Screen
    successContainer: { flex: 1, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center' },
    successCard: { backgroundColor: '#FFF', width: '85%', padding: 32, borderRadius: 32, alignItems: 'center', elevation: 4 },
    successIconBg: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
    successTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
    successAmount: { fontSize: 40, fontWeight: '800', color: COLORS.text, marginTop: 8 },
    successSub: { fontSize: 16, color: COLORS.subText, marginTop: 8 },
    txnDetails: { width: '100%', marginTop: 32, paddingTop: 24, borderTopWidth: 1, borderColor: '#F1F5F9', gap: 12 },
    txnRow: { flexDirection: 'row', justifyContent: 'space-between' },
    txnLabel: { color: COLORS.subText },
    txnValue: { color: COLORS.text, fontWeight: '600' },
    doneBtn: { marginTop: 40, paddingVertical: 16, paddingHorizontal: 48, backgroundColor: COLORS.white, borderRadius: 30, borderWidth: 1, borderColor: COLORS.border },
    doneBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 16 },

    loaderOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.8)', justifyContent: 'center', alignItems: 'center', zIndex: 99 }
});

export default UPISimulationScreen;
