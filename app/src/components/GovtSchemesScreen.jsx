import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    SafeAreaView,
    Dimensions,
    StatusBar,
    Animated,
    Linking,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Color Palette
const COLORS = {
    background: '#F2F2F7',
    primary: '#1A1C1E',
    white: '#FFFFFF',
    text: '#1A1C1E',
    subText: '#64748B',
    accentPurple: '#C084FC',
    accentGreen: '#4ADE80',
    success: '#059669',
    warning: '#D97706',
    border: '#E2E8F0',

    // Pastels for Cards
    pastelGreen: '#F0FDF4', // Very light green
    pastelGreenDark: '#DCFCE7', // Slightly darker
    pastelBlue: '#EFF6FF',
    pastelBlueDark: '#DBEAFE',
    pastelYellow: '#FEFCE8',
    pastelYellowDark: '#FEF9C3',
    pastelPink: '#FFF1F2',
    pastelPinkDark: '#FFE4E6',
};

// Mesh Gradient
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
                        opacity: 0.03 + (i * 0.002),
                    }}
                />
            );
        })}
    </View>
);

// Comprehensive Government Schemes Database
const ALL_SCHEMES = [
    {
        id: 'pm_kisan',
        name: 'PM-KISAN Samman Nidhi',
        benefit: '₹6,000 / year',
        benefitLabel: 'Direct Transfer',
        colorBg: COLORS.pastelGreen,
        darkColorBg: COLORS.pastelGreenDark,
        icon: 'sprout',
        url: 'https://pmkisan.gov.in/',
        eligibility: {
            occupations: ['Farmer'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'kcc',
        name: 'Kisan Credit Card (KCC)',
        benefit: '4% Interest',
        benefitLabel: 'Low Interest Loan',
        colorBg: COLORS.pastelYellow,
        darkColorBg: COLORS.pastelYellowDark,
        icon: 'card-account-details-outline',
        url: 'https://www.myscheme.gov.in/schemes/kcc',
        eligibility: {
            occupations: ['Farmer'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'mudra',
        name: 'MUDRA Loan Scheme',
        benefit: 'Up to ₹10 Lakh',
        benefitLabel: 'Business Loan',
        colorBg: COLORS.pastelBlue,
        darkColorBg: COLORS.pastelBlueDark,
        icon: 'briefcase-outline',
        url: 'https://www.mudra.org.in/',
        eligibility: {
            occupations: ['MSME Owner', 'Entrepreneur', 'Self-Employed'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'svanidhi',
        name: 'PM SVANidhi',
        benefit: 'Up to ₹50,000',
        benefitLabel: 'Street Vendor Loan',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'store',
        url: 'https://pmsvanidhi.mohua.gov.in/',
        eligibility: {
            occupations: ['Street Vendor', 'Self-Employed'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'ayushman',
        name: 'Ayushman Bharat',
        benefit: '₹5 Lakh Coverage',
        benefitLabel: 'Health Insurance',
        colorBg: COLORS.pastelGreen,
        darkColorBg: COLORS.pastelGreenDark,
        icon: 'hospital-box',
        url: 'https://pmjay.gov.in/',
        eligibility: {
            occupations: ['Laborer', 'Farmer', 'Self-Employed', 'Salaried'],
            minAge: null,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'sukanya',
        name: 'Sukanya Samriddhi Yojana',
        benefit: '8.2% Interest',
        benefitLabel: 'Girl Child Savings',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'account-child',
        url: 'https://www.nsiindia.gov.in/',
        eligibility: {
            occupations: null,
            minAge: null,
            maxAge: null,
            gender: 'Female',
        }
    },
    {
        id: 'scholarship',
        name: 'PM Scholarship Scheme',
        benefit: '₹2,500 / month',
        benefitLabel: 'Education Support',
        colorBg: COLORS.pastelBlue,
        darkColorBg: COLORS.pastelBlueDark,
        icon: 'school',
        url: 'https://scholarships.gov.in/',
        eligibility: {
            occupations: ['Student'],
            minAge: 18,
            maxAge: 25,
            gender: null,
        }
    },
    {
        id: 'senior_savings',
        name: 'Senior Citizen Savings Scheme',
        benefit: '8.2% Interest',
        benefitLabel: 'Retirement Savings',
        colorBg: COLORS.pastelYellow,
        darkColorBg: COLORS.pastelYellowDark,
        icon: 'account-tie',
        url: 'https://www.nsiindia.gov.in/',
        eligibility: {
            occupations: ['Elderly (60+)'],
            minAge: 60,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'standup_india',
        name: 'Stand Up India',
        benefit: '₹10L - ₹1Cr',
        benefitLabel: 'Women Entrepreneur Loan',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'account-star',
        url: 'https://www.standupmitra.in/',
        eligibility: {
            occupations: ['Entrepreneur', 'MSME Owner'],
            minAge: 18,
            maxAge: null,
            gender: 'Female',
        }
    },
    {
        id: 'pmegp',
        name: 'PM Employment Generation Programme',
        benefit: 'Up to ₹25 Lakh',
        benefitLabel: 'Self-Employment Loan',
        colorBg: COLORS.pastelGreen,
        darkColorBg: COLORS.pastelGreenDark,
        icon: 'account-cash',
        url: 'https://www.kviconline.gov.in/pmegpeportal/',
        eligibility: {
            occupations: ['Entrepreneur', 'Self-Employed', 'MSME Owner'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'nsfdc',
        name: 'National Safai Karamcharis Finance',
        benefit: 'Up to ₹15 Lakh',
        benefitLabel: 'Sanitation Worker Loan',
        colorBg: COLORS.pastelOrange,
        darkColorBg: COLORS.pastelOrangeDark,
        icon: 'broom',
        url: 'https://nskfdc.nic.in/',
        eligibility: {
            occupations: ['Sanitation Worker', 'Manual Scavenger'],
            minAge: 18,
            maxAge: 55,
            gender: null,
        }
    },
    {
        id: 'scholarship_sc_st',
        name: 'Post Matric Scholarship SC/ST',
        benefit: 'Up to ₹2 Lakh/Year',
        benefitLabel: 'Education Support',
        colorBg: COLORS.pastelPurple,
        darkColorBg: COLORS.pastelPurpleDark,
        icon: 'school',
        url: 'https://scholarships.gov.in/',
        eligibility: {
            occupations: ['Student'],
            minAge: 16,
            maxAge: 30,
            gender: null,
        }
    },
    {
        id: 'skill_india',
        name: 'Pradhan Mantri Kaushal Vikas Yojana',
        benefit: 'Free Training + ₹8,000',
        benefitLabel: 'Skill Development',
        colorBg: COLORS.pastelBlue,
        darkColorBg: COLORS.pastelBlueDark,
        icon: 'hammer-wrench',
        url: 'https://www.pmkvyofficial.org/',
        eligibility: {
            occupations: ['Student', 'Unemployed', 'Youth'],
            minAge: 15,
            maxAge: 45,
            gender: null,
        }
    },
    {
        id: 'atal_pension',
        name: 'Atal Pension Yojana',
        benefit: '₹1,000-₹5,000/Month',
        benefitLabel: 'Pension After 60',
        colorBg: COLORS.pastelGreen,
        darkColorBg: COLORS.pastelGreenDark,
        icon: 'wallet',
        url: 'https://npscra.nsdl.co.in/atal-pension-yojana.php',
        eligibility: {
            occupations: ['Worker', 'Self-Employed', 'Laborer', 'Driver', 'Any'],
            minAge: 18,
            maxAge: 40,
            gender: null,
        }
    },
    {
        id: 'construction_worker',
        name: 'Building & Construction Workers Welfare',
        benefit: 'Up to ₹5 Lakh',
        benefitLabel: 'Construction Worker Benefits',
        colorBg: COLORS.pastelOrange,
        darkColorBg: COLORS.pastelOrangeDark,
        icon: 'hard-hat',
        url: 'https://bocw.labour.gov.in/',
        eligibility: {
            occupations: ['Construction Worker', 'Laborer', 'Mason'],
            minAge: 18,
            maxAge: 60,
            gender: null,
        }
    },
    {
        id: 'handicraft_artisan',
        name: 'National Handicrafts Development Programme',
        benefit: 'Up to ₹10 Lakh',
        benefitLabel: 'Artisan Support',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'palette',
        url: 'https://handicrafts.nic.in/',
        eligibility: {
            occupations: ['Artisan', 'Craftsperson', 'Weaver'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'sukanya_samriddhi',
        name: 'Sukanya Samriddhi Yojana',
        benefit: '7.6% Interest',
        benefitLabel: 'Girl Child Savings',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'human-female-girl',
        url: 'https://www.india.gov.in/sukanya-samriddhi-yojana',
        eligibility: {
            occupations: ['Parent', 'Guardian', 'Any'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'auto_driver',
        name: 'Auto/Taxi Driver Welfare Scheme',
        benefit: 'Up to ₹3 Lakh',
        benefitLabel: 'Driver Support',
        colorBg: COLORS.pastelBlue,
        darkColorBg: COLORS.pastelBlueDark,
        icon: 'taxi',
        url: 'https://labour.gov.in/',
        eligibility: {
            occupations: ['Driver', 'Auto Driver', 'Taxi Driver'],
            minAge: 18,
            maxAge: 60,
            gender: null,
        }
    },
    {
        id: 'fisheries',
        name: 'Pradhan Mantri Matsya Sampada Yojana',
        benefit: 'Up to ₹60 Lakh',
        benefitLabel: 'Fisheries Development',
        colorBg: COLORS.pastelGreen,
        darkColorBg: COLORS.pastelGreenDark,
        icon: 'fish',
        url: 'https://pmmsy.dof.gov.in/',
        eligibility: {
            occupations: ['Fisherman', 'Aquaculture', 'Fisher'],
            minAge: 18,
            maxAge: null,
            gender: null,
        }
    },
    {
        id: 'startup_india',
        name: 'Startup India Seed Fund',
        benefit: 'Up to ₹50 Lakh',
        benefitLabel: 'Startup Funding',
        colorBg: COLORS.pastelPurple,
        darkColorBg: COLORS.pastelPurpleDark,
        icon: 'rocket-launch',
        url: 'https://www.startupindia.gov.in/',
        eligibility: {
            occupations: ['Entrepreneur', 'Startup Founder', 'Innovator'],
            minAge: 18,
            maxAge: 45,
            gender: null,
        }
    },
    {
        id: 'widow_pension',
        name: 'National Widow Pension Scheme',
        benefit: '₹300-₹500/Month',
        benefitLabel: 'Widow Support',
        colorBg: COLORS.pastelPink,
        darkColorBg: COLORS.pastelPinkDark,
        icon: 'account-heart',
        url: 'https://nsap.nic.in/',
        eligibility: {
            occupations: ['Any'],
            minAge: 40,
            maxAge: null,
            gender: 'Female',
        }
    },
    {
        id: 'disability_pension',
        name: 'Indira Gandhi National Disability Pension',
        benefit: '₹300-₹500/Month',
        benefitLabel: 'Disability Support',
        colorBg: COLORS.pastelBlue,
        darkColorBg: COLORS.pastelBlueDark,
        icon: 'wheelchair-accessibility',
        url: 'https://nsap.nic.in/',
        eligibility: {
            occupations: ['Any'],
            minAge: 18,
            maxAge: 59,
            gender: null,
        }
    },
];

const TrafficLegend = ({ t }) => (
    <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Eligibility Scale:</Text>
        <View style={styles.legendRow}>
            <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#00C853' }]} />
                <Text style={styles.legendText}>High</Text>
            </View>
            <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FFD740' }]} />
                <Text style={styles.legendText}>Medium</Text>
            </View>
            <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FF5252' }]} />
                <Text style={styles.legendText}>Low</Text>
            </View>
        </View>
    </View>
);

const TrafficLight = ({ status }) => {
    let statusText = '';
    let statusColor = '#64748B';

    if (status === 'green') { statusText = 'High'; statusColor = '#00C853'; }
    if (status === 'yellow') { statusText = 'Medium'; statusColor = '#Fbc02d'; }
    if (status === 'red') { statusText = 'Low'; statusColor = '#D32F2F'; }

    return (
        <View style={{ alignItems: 'flex-end' }}>
            <View style={styles.trafficLightHousing}>
                {/* Red */}
                <View style={[styles.lightDot, {
                    backgroundColor: '#FF5252',
                    opacity: status === 'red' ? 1 : 0.2, // Lower inactive opacity for contrast
                    borderWidth: status === 'red' ? 3 : 0, // Thicker border
                    borderColor: '#FFEBEE', // Very light red ring
                    elevation: status === 'red' ? 8 : 0, // Stronger shadow
                    shadowColor: '#FF5252', // Colored shadow
                    shadowOpacity: 0.6,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 0 }
                }]} />

                {/* Yellow */}
                <View style={[styles.lightDot, {
                    backgroundColor: '#FFC107', // More vibrant yellow
                    opacity: status === 'yellow' ? 1 : 0.2,
                    borderWidth: status === 'yellow' ? 3 : 0,
                    borderColor: '#FFFDE7',
                    elevation: status === 'yellow' ? 8 : 0,
                    shadowColor: '#FFC107',
                    shadowOpacity: 0.6,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 0 }
                }]} />

                {/* Green */}
                <View style={[styles.lightDot, {
                    backgroundColor: '#00E676', // Brighter Green
                    opacity: status === 'green' ? 1 : 0.2,
                    borderWidth: status === 'green' ? 3 : 0,
                    borderColor: '#E8F5E9',
                    elevation: status === 'green' ? 8 : 0,
                    shadowColor: '#00E676',
                    shadowOpacity: 0.6,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 0 }
                }]} />
            </View>
            <Text style={{ fontSize: 11, fontWeight: '800', color: statusColor, marginTop: 6, paddingRight: 4, letterSpacing: 0.5 }}>
                {statusText.toUpperCase()}
            </Text>
        </View>
    );
};

const PastelSchemeCard = ({ name, benefit, benefitLabel, colorBg, darkColorBg, icon, matchScore, trafficStatus, onPress, onViewPress, btnText }) => (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.pastelCardContainer}>
        {/* TOP SECTION (COLORED) */}
        <View style={[styles.pastelCardTop, { backgroundColor: colorBg }]}>
            <View style={styles.cardHeaderRow}>
                <View style={[styles.tagPill, { backgroundColor: '#FFFFFF' }]}>
                    <Text style={[styles.tagText, { color: '#000', fontWeight: 'bold' }]}>{benefit}</Text>
                </View>
                {/* Traffic Light instead of Bookmark */}
                <TrafficLight status={trafficStatus} />
            </View>

            <Text style={styles.cardTitle}>{name}</Text>

            <View style={styles.matchRow}>
                <MaterialCommunityIcons name="check-decagram" size={16} color="#000" style={{ opacity: 0.6 }} />
                <Text style={styles.matchText}>{matchScore} Match</Text>
            </View>

            {/* Decorative arrow */}
            <View style={styles.arrowContainer}>
                <MaterialCommunityIcons name="arrow-right" size={20} color="#000" />
            </View>
        </View>

        {/* BOTTOM SECTION (WHITE) */}
        <View style={styles.pastelCardBottom}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={[styles.miniIconBox, { backgroundColor: darkColorBg }]}>
                    <MaterialCommunityIcons name={icon} size={20} color="#000" />
                </View>
                <View style={{ marginLeft: 12 }}>
                    <Text style={styles.bottomLabel}>Govt Scheme</Text>
                    <Text style={styles.bottomSubLabel}>{benefitLabel}</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.viewButton} onPress={onViewPress}>
                <Text style={styles.viewButtonText}>{btnText}</Text>
            </TouchableOpacity>
        </View>
    </TouchableOpacity>
);

const GovtSchemesScreen = ({ onBack, t }) => {
    const [loading, setLoading] = useState(true);
    const [fetchingStep, setFetchingStep] = useState(0);
    const [userProfile, setUserProfile] = useState(null);
    const [filteredSchemes, setFilteredSchemes] = useState([]);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Calculate age from DOB
    const calculateAge = (dob) => {
        if (!dob) return null;
        try {
            // DOB format: DD / MM / YYYY
            const parts = dob.split(' / ');
            if (parts.length !== 3) return null;
            const birthDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            return age;
        } catch (e) {
            return null;
        }
    };

    // Calculate match score for a scheme
    const calculateMatchScore = (scheme, profile, age) => {
        let score = 0;
        let maxScore = 0;

        // Occupation match (40 points)
        maxScore += 40;
        if (scheme.eligibility.occupations) {
            const userOccupation = profile.financial?.occupation;
            // Check if scheme accepts 'Any' occupation OR user's occupation is in the list
            if (scheme.eligibility.occupations.includes('Any') ||
                scheme.eligibility.occupations.includes(userOccupation)) {
                score += 40;
            }
        } else {
            score += 20; // Partial score if no occupation requirement
        }

        // Age match (30 points)
        maxScore += 30;
        if (scheme.eligibility.minAge !== null || scheme.eligibility.maxAge !== null) {
            if (age !== null) {
                const meetsMin = scheme.eligibility.minAge === null || age >= scheme.eligibility.minAge;
                const meetsMax = scheme.eligibility.maxAge === null || age <= scheme.eligibility.maxAge;
                if (meetsMin && meetsMax) {
                    score += 30;
                }
            }
        } else {
            score += 15; // Partial score if no age requirement
        }

        // Gender match (30 points)
        maxScore += 30;
        if (scheme.eligibility.gender) {
            if (profile.personal?.gender === scheme.eligibility.gender) {
                score += 30;
            }
        } else {
            score += 15; // Partial score if no gender requirement
        }

        return Math.round((score / maxScore) * 100);
    };

    // Determine traffic light status from match score
    const getTrafficStatus = (matchScore) => {
        if (matchScore >= 80) return 'green';
        if (matchScore >= 50) return 'yellow';
        return 'red';
    };

    useEffect(() => {
        const loadProfileAndFilterSchemes = async () => {
            try {
                const json = await AsyncStorage.getItem('user_profile');
                if (json) {
                    const profile = JSON.parse(json);
                    setUserProfile(profile);

                    const age = calculateAge(profile.personal?.dob);

                    console.log('📊 User Profile for Scheme Filtering:', {
                        occupation: profile.financial?.occupation,
                        age: age,
                        gender: profile.personal?.gender
                    });

                    // Filter and score schemes
                    const scoredSchemes = ALL_SCHEMES.map(scheme => {
                        const matchScore = calculateMatchScore(scheme, profile, age);
                        return {
                            ...scheme,
                            matchScore,
                            trafficStatus: getTrafficStatus(matchScore)
                        };
                    });

                    // Sort by match score (highest first) and filter out low matches
                    const relevantSchemes = scoredSchemes
                        .filter(s => s.matchScore >= 60) // Only show schemes with 60%+ match
                        .sort((a, b) => b.matchScore - a.matchScore);

                    console.log(`✅ Filtered Schemes: ${relevantSchemes.length} out of ${ALL_SCHEMES.length} total schemes`);
                    console.log('Top 3 Matches:', relevantSchemes.slice(0, 3).map(s => `${s.name} (${s.matchScore}%)`));

                    setFilteredSchemes(relevantSchemes);
                }
            } catch (error) {
                console.error('Error loading profile:', error);
                // Fallback: show all schemes if profile loading fails
                setFilteredSchemes(ALL_SCHEMES.map(s => ({ ...s, matchScore: 50, trafficStatus: 'yellow' })));
            }
        }


        loadProfileAndFilterSchemes();
    }, []);

    useEffect(() => {
        // loadProfileAndFilterSchemes();

        // Simulate "Zero-Input" Data Fetching Pipeline
        const steps = [
            t.loadingStep1 || "Connecting to API Setu...",
            t.loadingStep2 || "Fetching Aadhaar from DigiLocker...",
            t.loadingStep3 || "Analyzing Bank Statements...",
            t.loadingStep4 || "Verifying Occupation (e-Shram)...",
            t.loadingStep5 || "Running Satya-Darshi Engine...",
            t.done || "Complete"
        ];

        let currentStep = 0;
        const interval = setInterval(() => {
            if (currentStep < steps.length - 1) {
                setFetchingStep(currentStep);
                currentStep++;
            } else {
                clearInterval(interval);
                setLoading(false);
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }).start();
            }
        }, 800);

        return () => clearInterval(interval);
    }, []);

    const fetchSteps = [
        { label: "Identity (DigiLocker)", status: "verified", icon: "fingerprint" },
        { label: "Financials (AA Framework)", status: "analyzed", icon: "bank-outline" },
        { label: "Occupation (e-Shram)", status: "verified", icon: "briefcase-check-outline" },
    ];

    if (loading) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <StatusBar barStyle="dark-content" backgroundColor="#fff" />
                <View style={styles.loadingContent}>
                    <ActivityIndicator size="large" color={COLORS.primary} style={{ transform: [{ scale: 1.2 }] }} />
                    <Text style={styles.loadingText}>
                        {
                            [
                                t.loadingStep1 || "Connecting to API Setu...",
                                t.loadingStep2 || "Fetching Aadhaar data...",
                                t.loadingStep3 || "Analyzing Income Sources...",
                                t.loadingStep4 || "Verifying Occupation...",
                                t.loadingStep5 || "Finalizing Satya-Darshi Score..."
                            ][fetchingStep]
                        }
                    </Text>
                    <View style={styles.stepContainer}>
                        {fetchSteps.map((step, index) => (
                            <View key={index} style={[styles.stepItem, { opacity: index <= fetchingStep ? 1 : 0.4 }]}>
                                <View style={[styles.stepIconBox, index < fetchingStep && styles.stepIconBoxActive]}>
                                    <MaterialCommunityIcons
                                        name={index < fetchingStep ? "check" : step.icon}
                                        size={20}
                                        color={index < fetchingStep ? "#FFF" : "#64748B"}
                                    />
                                </View>
                                <Text style={[styles.stepLabel, index <= fetchingStep && styles.stepLabelActive]}>{step.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

            {/* Background Ambient Blurs */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color={COLORS.accentGreen} size={300} x={width} y={0} opacity={0.5} />
                <GradientBlurCircle color={COLORS.accentPurple} size={250} x={width - 50} y={150} opacity={0.4} />
            </View>

            {/* HEADER with Back Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
                </TouchableOpacity>
                <View style={{ marginLeft: 16 }}>
                    <Text style={styles.sectionTitle}>{t.govtSchemes || 'Govt Schemes'}</Text>
                    <Text style={{ fontSize: 12, color: COLORS.subText }}>{t.exploreSchemes || 'Explore Benefits'}</Text>
                </View>
            </View>

            {/* LIST OF SCHEMES - PASTEL CARDS with TRAFFIC LIGHTS */}
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Animated.View style={{ opacity: fadeAnim, gap: 20 }}>
                    {filteredSchemes.length > 0 ? (
                        filteredSchemes.map((scheme) => (
                            <PastelSchemeCard
                                key={scheme.id}
                                name={scheme.name}
                                benefit={scheme.benefit}
                                benefitLabel={scheme.benefitLabel}
                                colorBg={scheme.colorBg}
                                darkColorBg={scheme.darkColorBg}
                                icon={scheme.icon}
                                matchScore={`${scheme.matchScore}%`}
                                trafficStatus={scheme.trafficStatus}
                                btnText={t.view || 'View'}
                                onPress={() => Linking.openURL(scheme.url)}
                                onViewPress={() => Linking.openURL(scheme.url)}
                            />
                        ))
                    ) : (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <MaterialCommunityIcons name="information-outline" size={48} color={COLORS.subText} />
                            <Text style={{ fontSize: 16, color: COLORS.subText, marginTop: 16, textAlign: 'center' }}>
                                {t.noSchemes || 'No matching schemes found. Please update your profile.'}
                            </Text>
                        </View>
                    )}
                </Animated.View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    topBlurContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.5,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingContent: {
        alignItems: 'center',
        width: '85%',
    },
    loadingText: {
        marginTop: 32,
        fontSize: 18,
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 48,
        fontWeight: 'bold',
        lineHeight: 26,
        paddingHorizontal: 20,
    },
    stepContainer: {
        width: '100%',
        paddingHorizontal: 20,
    },
    stepItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    stepIconBox: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    stepIconBoxActive: {
        backgroundColor: COLORS.success,
    },
    stepLabel: {
        fontSize: 16,
        color: COLORS.subText,
    },
    stepLabelActive: {
        color: COLORS.text,
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 50,
        paddingBottom: 24,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },

    // LEGEND
    legendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255,255,255,0.6)',
        padding: 12,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.8)',
    },
    legendTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.subText,
    },
    legendRow: {
        flexDirection: 'row',
        gap: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    legendText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },

    // TRAFFIC LIGHT
    trafficLightHousing: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0,0,0,0.03)', // Lighter background
        padding: 8,
        borderRadius: 20,
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    lightDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },

    // PASTEL CARD STYLES
    pastelCardContainer: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        marginBottom: 10,
    },
    pastelCardTop: {
        padding: 24,
        paddingBottom: 36, // Extra space at bottom of color block
    },
    cardHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    tagPill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    tagText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    cardTitle: {
        fontSize: 26,
        fontWeight: '600',
        color: '#000',
        lineHeight: 32,
        marginBottom: 8,
        width: '90%',
    },
    matchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    matchText: {
        fontSize: 13,
        fontWeight: '500',
        color: 'rgba(0,0,0,0.6)',
    },
    arrowContainer: {
        position: 'absolute',
        right: 24,
        bottom: 24,
    },
    pastelCardBottom: {
        backgroundColor: '#FFF',
        paddingHorizontal: 24,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    miniIconBox: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#000',
    },
    bottomSubLabel: {
        fontSize: 11,
        color: COLORS.subText,
    },
    viewButton: {
        backgroundColor: '#000',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    viewButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },

    // SECTION
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    countBadge: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: 8,
    },
    countText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default GovtSchemesScreen;
