import React, { useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    StatusBar,
    ScrollView,
    Modal,
    Animated,
    Dimensions,
    Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import GovtSchemesScreen from './GovtSchemesScreen';
import LoanEligibilityScreen from './LoanEligibilityScreen';
import LoanEligibilityResultScreen from './LoanEligibilityResultScreen';
import InvestmentSimulationScreen from './InvestmentSimulationScreen';
import UserProfileScreen from './UserProfileScreen';
import FinancialAdvisorsScreen from './FinancialAdvisorsScreen';
import { checkLoanEligibility } from '../utils/loanEligibilityEngine';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Added if needed for profile but was already there potentially

const { width } = Dimensions.get('window');

// Color Palette
const COLORS = {
    punchRed: '#e63946',
    honeydew: '#E2E8F0', // Darker cool grey for better white card contrast
    honeydewDark: '#cbd5e1',
    frostedBlue: '#a8dadc',
    cerulean: '#457b9d',
    oxfordNavy: '#1d3557',
};

import AIAssistantScreen from './AIAssistantScreen';

import aiIconNormal from '../icons8-ai-w.png';
import aiIconSelected from '../icons8-ai-b.png';

// Simulated Glow Component (Concentric Circles)
const CardGlow = ({ color }) => (
    <View style={StyleSheet.absoluteFillObject}>
        <View style={styles.glowContainer}>
            {/* Position wrapper for Bottom-Right bloom */}
            <View style={{
                position: 'absolute',
                bottom: -90,
                right: -90,
                width: 180,
                height: 180,
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                {Array.from({ length: 50 }).map((_, i) => {
                    const size = 180 - (i * 3.5); // Smoother, wider spread
                    const opacity = 0.0005 + (i * 0.001); // Extremely subtle, barely visible
                    return (
                        <View
                            key={i}
                            style={[
                                styles.glowCircle,
                                {
                                    width: size,
                                    height: size,
                                    borderRadius: size / 2,
                                    backgroundColor: color,
                                    opacity: opacity
                                }
                            ]}
                        />
                    );
                })}
            </View>
        </View>
    </View>
);

const LandingScreen = ({ route, onNavigateHome, t, onChangeLanguage, onNavigateLoanEligibility, onNavigateUPISimulation, onNavigateGovtSchemes }) => {
    const { userProfile } = route.params || {};
    const [userName, setUserName] = useState(userProfile?.name || "Rajesh Kumar");

    React.useEffect(() => {
        const loadProfile = async () => {
            try {
                const json = await AsyncStorage.getItem('user_profile');
                if (json) {
                    const profile = JSON.parse(json);
                    if (profile.personal && profile.personal.name) {
                        setUserName(profile.personal.name);
                    } else if (profile.name) {
                        setUserName(profile.name);
                    }
                }
            } catch (e) { console.log("Profile Load Error", e); }
        };
        loadProfile();
    }, []);
    const [greeting, setGreeting] = useState('');
    const [loanInputData, setLoanInputData] = useState(null);
    const [loanResult, setLoanResult] = useState(null);
    const [viewMode, setViewMode] = useState('dashboard');
    const [menuVisible, setMenuVisible] = useState(false);

    const handleCheckEligibility = (inputData) => {
        const result = checkLoanEligibility(
            inputData.income,
            inputData.expenses,
            inputData.existingEMI,
            inputData.loanAmount,
            inputData.tenure,
            inputData.interestRate
        );
        setLoanInputData(inputData);
        setLoanResult(result);
        setViewMode('loan_result');
    };
    const [activeTab, setActiveTab] = React.useState('home');
    const slideAnim = React.useRef(new Animated.Value(width)).current;
    const contentSlideAnim = React.useRef(new Animated.Value(0)).current;
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    React.useEffect(() => {
        if (menuVisible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: width,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [menuVisible]);

    const handleTabChange = (tab) => {
        if (tab === activeTab) return;

        // Determine slide direction
        const tabs = ['ai', 'home', 'advisors', 'you'];
        const currentIndex = tabs.indexOf(activeTab);
        const newIndex = tabs.indexOf(tab);
        const direction = newIndex > currentIndex ? -width : width;

        // Slide out current content
        Animated.parallel([
            Animated.timing(contentSlideAnim, {
                toValue: -direction,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 0.95,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setActiveTab(tab);
            contentSlideAnim.setValue(direction);

            // Slide in new content
            Animated.parallel([
                Animated.spring(contentSlideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 80,
                    friction: 12,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    useNativeDriver: true,
                    tension: 80,
                    friction: 12,
                }),
            ]).start();
        });
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'ai':
                return <AIAssistantScreen t={t} />;
            case 'home':
                if (viewMode === 'simulations') {
                    return (
                        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                            <View style={styles.container}>
                                <View style={styles.header}>
                                    <TouchableOpacity onPress={() => setViewMode('dashboard')} style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <MaterialCommunityIcons name="arrow-left" size={32} color="#000" />
                                        <Text style={[styles.headerTitle, { marginLeft: 12, fontSize: 26 }]}>Simulations</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.simulationSection}>
                                    <View style={styles.jobBoardGrid}>
                                        {/* UPI Simulation Card */}
                                        <TouchableOpacity
                                            style={styles.jobCard}
                                            onPress={onNavigateUPISimulation}
                                            activeOpacity={0.96}
                                        >
                                            <View style={[styles.jobCardTop, { backgroundColor: '#FCE4EC' }]}>
                                                <MaterialCommunityIcons name="qrcode-scan" size={32} color="#D81B60" style={{ marginBottom: 8 }} />
                                                <Text style={[styles.jobTitleCentered, { fontSize: 13 }]}>{t.learnUpi || "UPI"}</Text>
                                            </View>
                                        </TouchableOpacity>

                                        {/* Net Banking Card */}
                                        <TouchableOpacity
                                            style={styles.jobCard}
                                            onPress={() => { }}
                                            activeOpacity={0.96}
                                        >
                                            <View style={[styles.jobCardTop, { backgroundColor: '#E3F2FD' }]}>
                                                <MaterialCommunityIcons name="laptop" size={32} color="#1565C0" style={{ marginBottom: 8 }} />
                                                <Text style={[styles.jobTitleCentered, { fontSize: 13 }]}>Net Bank</Text>
                                            </View>
                                        </TouchableOpacity>

                                        {/* Mutual Funds Card */}
                                        <TouchableOpacity
                                            style={styles.jobCard}
                                            onPress={() => setViewMode('investment_simulation')}
                                            activeOpacity={0.96}
                                        >
                                            <View style={[styles.jobCardTop, { backgroundColor: '#E0F2F1' }]}>
                                                <MaterialCommunityIcons name="chart-line" size={32} color="#00695C" style={{ marginBottom: 8 }} />
                                                <Text style={[styles.jobTitleCentered, { fontSize: 13 }]}>Funds</Text>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </ScrollView>
                    );
                }

                if (viewMode === 'loan_eligibility') {
                    return (
                        <LoanEligibilityScreen
                            onBack={() => setViewMode('dashboard')}
                            onCheckEligibility={handleCheckEligibility}
                            t={t}
                        />
                    );
                }

                if (viewMode === 'loan_result') {
                    return (
                        <LoanEligibilityResultScreen
                            result={loanResult}
                            inputData={loanInputData}
                            onBack={() => setViewMode('loan_eligibility')}
                            onCheckAgain={() => setViewMode('loan_eligibility')}
                            t={t}
                        />
                    );
                }

                if (viewMode === 'govt_schemes') {
                    return (
                        <GovtSchemesScreen
                            onBack={() => setViewMode('dashboard')}
                            t={t}
                        />
                    );
                }

                if (viewMode === 'investment_simulation') {
                    return (
                        <InvestmentSimulationScreen
                            onBack={() => setViewMode('dashboard')}
                        />
                    );
                }

                return (
                    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                        {/* White Minimalist Cards Grid */}
                        {/* Digital Munshi Expense Dashboard */}
                        <View style={styles.munshiDashboard}>
                            <View style={styles.munshiHeader}>
                                <Text style={styles.munshiTitle}>Daily Spend Monitor</Text>
                                <View style={styles.statusBadgeWarning}>
                                    <Text style={styles.statusText}>Warning</Text>
                                </View>
                            </View>
                            <View style={styles.meterContainer}>
                                <View style={styles.meterBarBg}>
                                    <View style={[styles.meterBarFill, { width: '70%', backgroundColor: '#FFB300' }]} />
                                </View>
                                <View style={styles.meterLabels}>
                                    <Text style={styles.meterValue}>₹350 Paid</Text>
                                    <Text style={styles.meterLimit}>Limit: ₹500</Text>
                                </View>
                            </View>
                            <Text style={styles.munshiMsg}>
                                "Careful Ravi! You spent <Text style={{ fontWeight: 'bold', color: '#D32F2F' }}>₹200 on Games</Text>. That is equal to 4kg of Urea."
                            </Text>
                        </View>

                        {/* Job Board Style Grid (Elegant 2x2) */}
                        <View style={styles.jobBoardGrid}>

                            {/* Loan Eligibility Card */}
                            <TouchableOpacity style={styles.dashboardCard} onPress={() => setViewMode('loan_eligibility')} activeOpacity={0.96}>
                                <View style={[styles.dashboardCardTop, { backgroundColor: '#F3E5F5' }]}>
                                    <MaterialCommunityIcons name="speedometer" size={80} color="#F3E5F5" style={[styles.watermarkIcon, { opacity: 1, color: 'rgba(0,0,0,0.05)' }]} />
                                    <Text style={styles.dashboardTitle}>{t.loanScore}</Text>
                                </View>
                                <View style={styles.dashboardCardBottom}>
                                    <View style={styles.miniIconCircle}>
                                        <MaterialCommunityIcons name="speedometer" size={20} color="#000" />
                                    </View>
                                    <View style={styles.actionPill}>
                                        <MaterialCommunityIcons name="arrow-right" size={16} color="#FFF" />
                                    </View>
                                </View>
                            </TouchableOpacity>

                            {/* Govt Schemes Card */}
                            <TouchableOpacity style={styles.dashboardCard} onPress={() => setViewMode('govt_schemes')} activeOpacity={0.96}>
                                <View style={[styles.dashboardCardTop, { backgroundColor: '#FFF3E0' }]}>
                                    <MaterialCommunityIcons name="bank" size={80} color="#FFF3E0" style={[styles.watermarkIcon, { opacity: 1, color: 'rgba(0,0,0,0.05)' }]} />
                                    <Text style={styles.dashboardTitle}>{t.govtSchemes}</Text>
                                </View>
                                <View style={styles.dashboardCardBottom}>
                                    <View style={styles.miniIconCircle}>
                                        <MaterialCommunityIcons name="bank" size={20} color="#000" />
                                    </View>
                                    <View style={styles.actionPill}>
                                        <MaterialCommunityIcons name="arrow-right" size={16} color="#FFF" />
                                    </View>
                                </View>
                            </TouchableOpacity>

                            {/* AI Assistant Card */}
                            <TouchableOpacity style={styles.dashboardCard} onPress={() => handleTabChange('ai')} activeOpacity={0.96}>
                                <View style={[styles.dashboardCardTop, { backgroundColor: '#E8F5E9' }]}>
                                    <MaterialCommunityIcons name="robot" size={80} color="#E8F5E9" style={[styles.watermarkIcon, { opacity: 1, color: 'rgba(0,0,0,0.05)' }]} />
                                    <Text style={styles.dashboardTitle}>{t.aiAssistant}</Text>
                                </View>
                                <View style={styles.dashboardCardBottom}>
                                    <View style={styles.miniIconCircle}>
                                        <MaterialCommunityIcons name="robot" size={20} color="#000" />
                                    </View>
                                    <View style={styles.actionPill}>
                                        <MaterialCommunityIcons name="arrow-right" size={16} color="#FFF" />
                                    </View>
                                </View>
                            </TouchableOpacity>

                            {/* Simulations Card (Grouped) */}
                            <TouchableOpacity style={styles.dashboardCard} onPress={() => setViewMode('simulations')} activeOpacity={0.96}>
                                <View style={[styles.dashboardCardTop, { backgroundColor: '#E3F2FD' }]}>
                                    <MaterialCommunityIcons name="play-circle-outline" size={80} color="#E3F2FD" style={[styles.watermarkIcon, { opacity: 1, color: 'rgba(0,0,0,0.05)' }]} />
                                    <Text style={styles.dashboardTitle}>Simulations</Text>
                                </View>
                                <View style={styles.dashboardCardBottom}>
                                    <View style={styles.miniIconCircle}>
                                        <MaterialCommunityIcons name="play-circle-outline" size={20} color="#000" />
                                    </View>
                                    <View style={styles.actionPill}>
                                        <MaterialCommunityIcons name="arrow-right" size={16} color="#FFF" />
                                    </View>
                                </View>
                            </TouchableOpacity>

                        </View>
                    </ScrollView>
                );
            case 'you':
                return <UserProfileScreen t={t} />;
            case 'advisors':
                return <FinancialAdvisorsScreen />;
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.honeydew} />

            {/* Header - Only visible on Home Tab and Dashboard View */}
            {activeTab === 'home' && viewMode === 'dashboard' && (
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greetingText}>{t.goodMorning}</Text>
                        <Text style={styles.userName}>{userName}</Text>
                    </View>

                    {/* Profile Icon */}
                    <TouchableOpacity
                        style={styles.profileButton}
                        onPress={() => setMenuVisible(!menuVisible)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.profileIcon}>
                            <MaterialCommunityIcons name="account" size={24} color={COLORS.honeydew} />
                        </View>
                    </TouchableOpacity>
                </View>
            )}

            {/* Sliding Menu Drawer */}
            <Modal
                visible={menuVisible}
                transparent={true}
                animationType="none"
                onRequestClose={() => setMenuVisible(false)}
            >
                <TouchableOpacity
                    style={styles.menuOverlay}
                    activeOpacity={1}
                    onPress={() => setMenuVisible(false)}
                >
                    <Animated.View
                        style={[
                            styles.menuDrawer,
                            {
                                transform: [{ translateX: slideAnim }]
                            }
                        ]}
                    >
                        {/* Menu Header */}
                        <View style={styles.menuHeader}>
                            <View style={styles.menuProfileSection}>
                                <View style={styles.menuProfileIcon}>
                                    <MaterialCommunityIcons name="account-circle" size={48} color={COLORS.cerulean} />
                                </View>
                                <View>
                                    <Text style={styles.menuProfileName}>Manoj</Text>
                                    <Text style={styles.menuProfileEmail}>manoj@example.com</Text>
                                </View>
                            </View>
                        </View>

                        {/* Menu Items */}
                        <View style={styles.menuItemsContainer}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => {
                                    setMenuVisible(false);
                                    setTimeout(() => onChangeLanguage(), 300);
                                }}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons name="translate" size={24} color={COLORS.cerulean} style={styles.menuIconVector} />
                                <Text style={styles.menuText}>{t.changeLanguage}</Text>
                            </TouchableOpacity>

                            <View style={styles.menuDivider} />

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => setMenuVisible(false)}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons name="cog" size={24} color={COLORS.cerulean} style={styles.menuIconVector} />
                                <Text style={styles.menuText}>{t.settings}</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => setMenuVisible(false)}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons name="information" size={24} color={COLORS.cerulean} style={styles.menuIconVector} />
                                <Text style={styles.menuText}>{t.about}</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </TouchableOpacity>
            </Modal>

            {/* Animated Content with Slide Transition */}
            <Animated.View
                style={[
                    styles.contentContainer,
                    {
                        transform: [
                            { translateX: contentSlideAnim },
                            { scale: scaleAnim }
                        ]
                    }
                ]}
            >
                {renderContent()}
            </Animated.View>

            {/* Pill-Style Bottom Navigation */}
            <View style={styles.bottomNavContainer}>
                <View style={styles.bottomNav}>
                    {/* Home - Active Pill Style */}
                    <TouchableOpacity
                        style={styles.navItem}
                        onPress={() => handleTabChange('home')}
                        activeOpacity={0.7}
                    >
                        {activeTab === 'home' ? (
                            <View style={styles.activePill}>
                                <MaterialCommunityIcons name="home-outline" size={24} color="#000" />
                            </View>
                        ) : (
                            <MaterialCommunityIcons name="home-outline" size={24} color="#5f6368" />
                        )}
                        <Text style={[styles.navText, activeTab === 'home' && styles.navTextActive]}>{t.home}</Text>
                    </TouchableOpacity>

                    {/* AI Assistant */}
                    <TouchableOpacity
                        style={styles.navItem}
                        onPress={() => handleTabChange('ai')}
                        activeOpacity={0.7}
                    >
                        {activeTab === 'ai' ? (
                            <View style={styles.activePill}>
                                <Image source={aiIconSelected} style={{ width: 24, height: 24 }} resizeMode="contain" />
                            </View>
                        ) : (
                            <Image source={aiIconNormal} style={{ width: 24, height: 24, tintColor: '#5f6368' }} resizeMode="contain" />
                        )}
                        <Text style={[styles.navText, activeTab === 'ai' && styles.navTextActive]}>{t.ai}</Text>
                    </TouchableOpacity>

                    {/* Advisors (Connect) */}
                    <TouchableOpacity
                        style={styles.navItem}
                        onPress={() => handleTabChange('advisors')}
                        activeOpacity={0.7}
                    >
                        {activeTab === 'advisors' ? (
                            <View style={styles.activePill}>
                                <MaterialCommunityIcons name="handshake-outline" size={24} color="#000" />
                            </View>
                        ) : (
                            <MaterialCommunityIcons name="handshake-outline" size={24} color="#5f6368" />
                        )}
                        <Text style={[styles.navText, activeTab === 'advisors' && styles.navTextActive]}>Experts</Text>
                    </TouchableOpacity>

                    {/* You (Profile) */}
                    <TouchableOpacity
                        style={styles.navItem}
                        onPress={() => handleTabChange('you')}
                        activeOpacity={0.7}
                    >
                        {activeTab === 'you' ? (
                            <View style={styles.activePill}>
                                <MaterialCommunityIcons name="account-circle-outline" size={24} color="#000" />
                            </View>
                        ) : (
                            <View style={styles.navAvatarContainer}>
                                <MaterialCommunityIcons name="account-circle-outline" size={24} color="#5f6368" />
                            </View>
                        )}
                        <Text style={[styles.navText, activeTab === 'you' && styles.navTextActive]}>{t.you}</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.honeydew,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        paddingTop: 20,
        paddingBottom: 16,
    },
    greetingText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
        fontFamily: 'sans-serif',
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1d3557',
        fontFamily: 'sans-serif-medium',
    },

    // Profile Icon
    profileButton: {
        padding: 4,
    },
    profileIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.cerulean,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: COLORS.oxfordNavy,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },

    // Menu Drawer
    menuOverlay: {
        flex: 1,
        backgroundColor: 'rgba(29, 53, 87, 0.5)',
    },
    menuDrawer: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: width * 0.75,
        backgroundColor: COLORS.honeydew,
        elevation: 16,
        shadowColor: COLORS.oxfordNavy,
        shadowOffset: { width: -2, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    menuHeader: {
        backgroundColor: COLORS.cerulean,
        padding: 24,
        paddingTop: 60,
        paddingBottom: 32,
    },
    menuProfileSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuProfileIcon: {
        marginRight: 16,
    },
    menuProfileName: {
        color: COLORS.honeydew,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    menuProfileEmail: {
        color: COLORS.frostedBlue,
        fontSize: 14,
    },
    menuItemsContainer: {
        paddingTop: 8,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingVertical: 16,
    },
    menuIconVector: {
        marginRight: 16,
        width: 28,
    },
    menuText: {
        fontSize: 16,
        color: COLORS.oxfordNavy,
        fontWeight: '400',
    },
    menuDivider: {
        height: 1,
        backgroundColor: COLORS.frostedBlue,
        marginVertical: 8,
        marginHorizontal: 16,
    },

    // Content Container
    contentContainer: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },

    // Tab Content
    tabContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },

    // Digital Munshi Dashboard
    munshiDashboard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        borderLeftWidth: 4,
        borderLeftColor: '#FFB300', // Warning Color
    },
    munshiHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    munshiTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statusBadgeWarning: {
        backgroundColor: '#FFF8E1',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#FFB300',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#FFB300',
    },
    meterContainer: {
        marginBottom: 12,
    },
    meterBarBg: {
        height: 8,
        backgroundColor: '#EEE',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 6,
    },
    meterBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    meterLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    meterValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
    meterLimit: {
        fontSize: 12,
        color: '#757575',
    },
    munshiMsg: {
        fontSize: 13,
        color: '#555',
        fontStyle: 'italic',
        backgroundColor: '#FAFAFA',
        padding: 10,
        borderRadius: 8,
    },

    // Dashboard Grid Cards
    dashboardCard: {
        width: '48%',
        backgroundColor: '#FFF',
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        height: 170,
        marginBottom: 20,
    },
    dashboardCardTop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        position: 'relative',
    },
    watermarkIcon: {
        position: 'absolute',
        right: -20,
        bottom: -20,
        transform: [{ rotate: '-15deg' }],
    },
    dashboardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1A1C1E',
        textAlign: 'center',
        zIndex: 1,
        letterSpacing: 0.3,
    },
    dashboardCardBottom: {
        height: 50,
        backgroundColor: '#FFF',
        paddingHorizontal: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    miniIconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionPill: {
        backgroundColor: '#000',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Job Board Style Cards (Simulations List - Now 3 Columns)
    jobBoardGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start', // Align left/flex-start for rows
        gap: 8, // Use gap for spacing
        paddingHorizontal: 4,
    },
    jobCard: {
        width: '31%', // 3 Columns (approx 31% * 3 + gaps)
        backgroundColor: '#FFF',
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        height: 110, // Smaller Square-ish height
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    jobCardTop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 8,
    },
    jobTitleCentered: {
        fontSize: 12, // Smaller font for 3-col
        fontWeight: 'bold',
        color: '#1a1a1a',
        textAlign: 'center',
        marginTop: 4,
    },
    // Remnants not used in 3-col compact mode, but keeping valid
    jobCardBottom: {
        height: 0,
        paddingHorizontal: 0,
        opacity: 0,
    },
    jobFooterContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    jobIconCircle: {
        width: 40, // Larger Icon Circle
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    jobFooterTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1a1a1a',
        flexShrink: 1, // Prevent overlap
        lineHeight: 18,
    },
    jobFooterLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    jobSubtitle: {
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
    },
    jobViewBtn: {
        backgroundColor: '#000',
        paddingVertical: 10, // Larger Button
        paddingHorizontal: 20,
        borderRadius: 24,
    },
    jobViewBtnText: {
        color: '#FFF',
        fontSize: 13, // Larger Text
        fontWeight: 'bold',
    },

    // Standard Bottom Navigation
    bottomNavContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f1f3f4',
        elevation: 8,
    },
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 72,
        paddingBottom: 8, // Adjust for safe area if needed
    },
    navItem: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    activePill: {
        backgroundColor: '#c2e7ff', // Light Blue Pill (GPay Style)
        paddingHorizontal: 20,
        paddingVertical: 4,
        borderRadius: 16,
        marginBottom: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navText: {
        fontSize: 10,
        fontWeight: '500',
        marginTop: 4,
        color: '#64748B', // Slate 500 - Visible gray
    },
    navTextActive: {
        color: '#0F172A', // Slate 900 - Active color
        fontWeight: '700',
    },
    navAvatarContainer: {
        marginBottom: 4,
    },

    // Keep Glow Components if needed for other screens or transitions
    cardGlow: {
        position: 'absolute',
        width: 200,
        height: 200,
        top: '50%',
        left: '50%',
        marginTop: -100,
        marginLeft: -100,
        opacity: 0.8,
    },
    glowContainer: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
        borderRadius: 24,
    },
    glowCircle: {
        position: 'absolute',
    },
});

export default LandingScreen;
