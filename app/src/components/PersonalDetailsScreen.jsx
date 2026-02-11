import React, { useState, useEffect } from 'react';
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
    ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Calendar } from 'react-native-calendars';
import VoiceAssistant from '../utils/VoiceAssistant';
import { translations } from '../utils/translations';

const { width, height } = Dimensions.get('window');

// Generate years from 1950 to current year
// Generate years from 1950 to current year
const currentYear = new Date().getFullYear();
const YEARS_LIST = Array.from({ length: currentYear - 1949 }, (_, i) => 1950 + i).reverse();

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
            const currentOpacity = (opacity / 30) * (i / 10); // Fade from center out
            return (
                <View
                    key={i}
                    style={{
                        position: 'absolute',
                        width: currentSize,
                        height: currentSize,
                        borderRadius: currentSize / 2,
                        backgroundColor: color,
                        opacity: 0.03 + (i * 0.002), // Layered opacity for distinct blur
                    }}
                />
            );
        })}
    </View>
);

const PersonalDetailsScreen = ({ route, navigation }) => {
    // Get language and mode from params (default to en and manual)
    const { language = 'en', mode = 'manual' } = route.params || {};

    // State Variables
    const [name, setName] = useState('');
    const [gender, setGender] = useState('');
    const [dob, setDob] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false); // Restored

    // Initialize Voice Mode based on navigation param
    const [isVoiceMode, setVoiceMode] = useState(mode === 'voice');

    const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date('2000-01-01')); // Default to 2000 for DOB convenience
    const [isYearPickerMode, setIsYearPickerMode] = useState(false);

    const t = translations[language] || translations['en']; // Get localized strings

    // Load saved data from AsyncStorage on mount
    useEffect(() => {
        loadUserDetails();
    }, []);

    const loadUserDetails = async () => {
        try {
            // Load user data as single JSON object
            const json = await AsyncStorage.getItem('user_profile');
            if (json) {
                const data = JSON.parse(json);
                // Access nested 'personal' object
                if (data.personal) {
                    if (data.personal.name) setName(data.personal.name);
                    if (data.personal.gender) setGender(data.personal.gender);
                    if (data.personal.dob) setDob(data.personal.dob);
                }
                console.log('✅ Loaded user profile:', data);
            }
        } catch (error) {
            console.error('Error loading user details:', error);
        }
    };

    const saveUserDetails = async () => {
        try {
            // Get existing data first to preserve other sections (like financial)
            const json = await AsyncStorage.getItem('user_profile');
            let existingData = json ? JSON.parse(json) : {};

            // Update only 'personal' section
            const updatedData = {
                ...existingData,
                personal: {
                    name: name,
                    gender: gender,
                    dob: dob,
                    language: language
                },
                lastUpdated: new Date().toISOString()
            };

            await AsyncStorage.setItem('user_profile', JSON.stringify(updatedData));
            console.log('✅ Saved user profile:', updatedData);
        } catch (error) {
            console.error('Error saving user details:', error);
        }
    };

    // Voice Flow Logic
    useEffect(() => {
        if (isVoiceMode) {
            // Speak Initial Greeting only if we just landed here in Voice Mode
            // (Greeting "Starting Voice Assistant" is redundant if we did it in Mode Screen? 
            //  Actually, Mode Screen says "Starting...", so here we just start questions)
            const timer = setTimeout(() => startVoiceFlow(), 1000);
            return () => clearTimeout(timer);
        } else {
            VoiceAssistant.stopSpeaking();
            VoiceAssistant.stopListening();
            setIsListening(false);
        }
    }, [isVoiceMode]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            VoiceAssistant.stopSpeaking();
            VoiceAssistant.stopListening();
        };
    }, []);

    const startVoiceFlow = async () => {
        // Step 1: Name
        if (!name) {
            await speakAndListen(t.askName, (text) => {
                setName(text);
                // Trigger next step after small delay
                setTimeout(() => startVoiceFlow(), 1000);
            });
            return;
        }

        // Step 2: Gender
        if (!gender) {
            await speakAndListen(t.askGender, (text) => {
                const lower = text.toLowerCase();
                // Simple keyword matching for English, might need more robust matching for other langs
                // For hackathon, we assume they say something recognizable or we map it later
                if (lower.includes('female') || text.includes('பெண்') || text.includes('mahila')) setGender('Female');
                else if (lower.includes('male') || text.includes('ஆண்') || text.includes('purush')) setGender('Male');
                else setGender('Male'); // Default to Male if not recognized
                setTimeout(() => startVoiceFlow(), 1000);
            });
            return;
        }

        // Step 3: DOB
        if (!dob) {
            await speakAndListen(t.askDob, (text) => {
                VoiceAssistant.speak("Please check the calendar.");
                setCalendarVisible(true);
            });
            return;
        }
    };

    const speakAndListen = async (prompt, onResult) => {
        setIsListening(true);
        VoiceAssistant.speak(prompt);
        // Wait for TTS to finish roughly or use Tts events (simplified delay here)
        setTimeout(async () => {
            await VoiceAssistant.startListening((text) => {
                onResult(text);
                setIsListening(false);
            });
        }, 3000); // 3s delay for TTS (longer for Tamil/Hindi phrases)
    };

    const handleDateSelect = (day) => {
        // Format: YYYY-MM-DD -> DD/MM/YYYY
        const parts = day.dateString.split('-');
        const formattedDate = `${parts[2]} / ${parts[1]} / ${parts[0]}`;
        setDob(formattedDate);
        setCalendarVisible(false);
    };

    const handleYearSelect = (year) => {
        const newDate = new Date(currentCalendarDate);
        newDate.setFullYear(year);
        setCurrentCalendarDate(newDate);
        setIsYearPickerMode(false); // Switch back to calendar
    };

    const handleNext = async () => {
        if (name.trim()) {
            // Save user details to AsyncStorage
            await saveUserDetails();

            navigation.navigate('FinancialWizard', {
                language,
                personalDetails: { name, gender, dob }
            });
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar
                translucent
                backgroundColor="transparent"
                barStyle="dark-content"
            />

            {/* Background Ambient Blurs - Mesh Gradient Simulation with Programmatic Blur */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color="#C084FC" size={300} x={width} y={0} opacity={0.6} />
                <GradientBlurCircle color="#60A5FA" size={250} x={width - 50} y={80} opacity={0.5} />
                <GradientBlurCircle color="#F472B6" size={200} x={width - 100} y={-20} opacity={0.4} />
            </View>

            <View style={styles.contentContainer}>
                {/* Header with Voice Toggle */}
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.title}>{t.personalDetails || 'Personal Details'}</Text>
                        <Text style={styles.subtitle}>{t.welcomeKnowYou || "Welcome! Let's get to know you better"}</Text>
                    </View>
                    {/* Voice Toggle Removed */}
                </View>

                {/* Form Fields */}
                <View style={styles.formContainer}>

                    {/* Full Name Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>{t.fullName || 'Full Name'}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t.enterFullName || "Enter Full Name"}
                            placeholderTextColor="#999"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    {/* DOB Input with Calendar Trigger */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date of Birth</Text>
                        <TouchableOpacity
                            style={styles.inputWrapper}
                            onPress={() => setCalendarVisible(true)}
                        >
                            <TextInput
                                style={[styles.input, { paddingRight: 40 }]}
                                placeholder="DD / MM / YYYY"
                                placeholderTextColor="#999"
                                value={dob}
                                editable={false} // Prevent typing, force calendar use
                                pointerEvents="none" // Ensure touch passes to TouchableOpacity
                            />
                            <MaterialCommunityIcons name="calendar-month-outline" size={20} color="#666" style={styles.inputIcon} />
                        </TouchableOpacity>
                    </View>

                    {/* Calendar Modal */}
                    <Modal
                        visible={isCalendarVisible}
                        transparent={true}
                        animationType="slide"
                        onRequestClose={() => setCalendarVisible(false)}
                    >
                        {/* ... (Calendar Content - kept same, implicitly handled by not changing inner content) ... */}
                        <View style={styles.modalOverlay}>
                            <View style={styles.calendarContainer}>
                                {/* Custom Header for Year selection */}
                                <View style={styles.calendarHeader}>
                                    <Text style={styles.calendarTitle}>Select Date of Birth</Text>
                                    <TouchableOpacity
                                        style={styles.yearSelectorButton}
                                        onPress={() => setIsYearPickerMode(!isYearPickerMode)}
                                    >
                                        <Text style={styles.yearSelectorText}>
                                            {currentCalendarDate.getFullYear()}
                                        </Text>
                                        <MaterialCommunityIcons
                                            name={isYearPickerMode ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#000"
                                        />
                                    </TouchableOpacity>
                                </View>

                                {isYearPickerMode ? (
                                    <View style={styles.yearListContainer}>
                                        <FlatList
                                            data={YEARS_LIST}
                                            keyExtractor={(item) => item.toString()}
                                            renderItem={({ item }) => (
                                                <TouchableOpacity
                                                    style={[
                                                        styles.yearItem,
                                                        item === currentCalendarDate.getFullYear() && styles.yearItemActive
                                                    ]}
                                                    onPress={() => handleYearSelect(item)}
                                                >
                                                    <Text style={[
                                                        styles.yearText,
                                                        item === currentCalendarDate.getFullYear() && styles.yearTextActive
                                                    ]}>{item}</Text>
                                                </TouchableOpacity>
                                            )}
                                            getItemLayout={(data, index) => (
                                                { length: 50, offset: 50 * index, index }
                                            )}
                                            initialScrollIndex={YEARS_LIST.indexOf(currentCalendarDate.getFullYear()) > -1 ? YEARS_LIST.indexOf(currentCalendarDate.getFullYear()) : 0}
                                        />
                                    </View>
                                ) : (
                                    <Calendar
                                        current={currentCalendarDate.toISOString().split('T')[0]}
                                        onDayPress={handleDateSelect}
                                        onMonthChange={(month) => {
                                            const newDate = new Date(currentCalendarDate);
                                            newDate.setFullYear(month.year);
                                            newDate.setMonth(month.month - 1);
                                            setCurrentCalendarDate(newDate);
                                        }}
                                        theme={{
                                            todayTextColor: '#000',
                                            arrowColor: '#000',
                                            selectedDayBackgroundColor: '#000',
                                            selectedDayTextColor: '#ffffff',
                                            textMonthFontWeight: 'bold',
                                            textMonthFontSize: 16,
                                        }}
                                        enableSwipeMonths={true}
                                    />
                                )}

                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={() => setCalendarVisible(false)}
                                >
                                    <Text style={styles.closeButtonText}>{t.close || 'Close'}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Modal>


                    {/* Gender Selection (Adapting "Or with Facebook/Google" style) */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>{t.gender || 'Gender'}</Text>
                        <View style={styles.genderRow}>
                            {[(t.male || 'Male'), (t.female || 'Female'), (t.other || 'Other')].map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    style={[
                                        styles.genderBtn,
                                        gender === g && styles.genderBtnActive
                                    ]}
                                    onPress={() => setGender(g)}
                                >
                                    {gender === g && <MaterialCommunityIcons name="check" size={16} color="#000" style={{ marginRight: 4 }} />}
                                    <Text style={[
                                        styles.genderText,
                                        gender === g && styles.genderTextActive
                                    ]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Next Button */}
                    <TouchableOpacity
                        style={[styles.primaryButton, !name.trim() && styles.disabledButton]}
                        onPress={handleNext}
                        disabled={!name.trim()}
                    >
                        <Text style={styles.primaryButtonText}>{t.next || 'Next'}</Text>
                    </TouchableOpacity>

                    {/* Footer Text */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>{t.alreadyHaveAccount || 'Already have an account?'} <Text style={styles.linkText}>{t.logIn || 'Log In'}</Text></Text>
                    </View>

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
    // Ambient Background Blurs
    topBlurContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.6, // Extended height
        overflow: 'hidden',
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
    },
    header: {
        marginBottom: 40,
        alignItems: 'flex-start',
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
        fontWeight: 'bold', // Match reference Heavy weight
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
        borderRadius: 12, // Reduced radius to match image approx
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },
    inputIcon: {
        position: 'absolute',
        right: 16,
    },
    // Gender Row resembling the "Facebook | Google" buttons
    genderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    genderBtn: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 14,
        borderWidth: 1.5,
        borderColor: COLORS.inputBorder,
        borderRadius: 12,
        backgroundColor: '#fff',
    },
    genderBtnActive: {
        borderColor: '#000', // Black border for selection
        backgroundColor: '#F9FAFB',
    },
    genderText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    genderTextActive: {
        color: '#000',
    },
    primaryButton: {
        backgroundColor: COLORS.primaryBtn,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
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
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 'auto',
        marginBottom: 40,
    },
    footerText: {
        fontSize: 14,
        color: COLORS.subText,
    },
    linkText: {
        fontWeight: 'bold',
        color: '#000',
        textDecorationLine: 'underline',
    },
    // Calendar Modal Styles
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
        maxHeight: '80%', // Limit height for list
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
    yearSelectorButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    yearSelectorText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
        marginRight: 4,
    },
    yearListContainer: {
        height: 350, // Fixed height for calendar replacement
        width: '100%',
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
        fontSize: 18,
        color: '#333',
    },
    yearTextActive: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 20,
    },
    closeButton: {
        marginTop: 16,
        alignItems: 'center',
        padding: 12,
    },
    closeButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
    headerRow: {
        marginBottom: 30,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    // ... kept old header styles if referenced, but now using headerRow mainly
    header: {
        marginBottom: 40,
        alignItems: 'flex-start',
    },
    voiceToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#000',
        gap: 6,
    },
    voiceToggleActive: {
        backgroundColor: '#000',
        borderColor: '#000',
    },
    voiceToggleText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#000',
    },
    voiceToggleTextActive: {
        color: '#fff',
    },
    listeningIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ff4444',
        marginLeft: 4,
    },
    // Mode Selection Modal Styles
    modeCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 30,
        alignItems: 'center',
        width: '90%',
        elevation: 10,
    },
    modeTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 8,
        textAlign: 'center',
    },
    modeSubtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 20,
    },
    modeButtonPrimary: {
        flexDirection: 'row',
        backgroundColor: '#6C5CE7', // Punchy Purple
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 4,
        gap: 12,
    },
    modeButtonTextPrimary: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    modeButtonSecondary: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#000',
        gap: 12,
    },
    modeButtonTextSecondary: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default PersonalDetailsScreen;

