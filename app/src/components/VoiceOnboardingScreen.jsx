import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions, StatusBar, Animated } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { translations } from '../utils/translations';
import VoiceAssistant from '../utils/VoiceAssistant';

const { width, height } = Dimensions.get('window');

const VoiceOnboardingScreen = ({ route, navigation }) => {
    const { language = 'en' } = route.params || {};
    const t = translations[language] || translations['en'];

    const [currentStep, setCurrentStep] = useState(0);
    const [status, setStatus] = useState('IDLE'); // IDLE, LISTENING, PROCESSING, CONFIRMING
    const [spokenText, setSpokenText] = useState('');

    // Form Data
    const [formData, setFormData] = useState({
        name: '',
        gender: '',
        dob: ''
    });

    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Animation for Microphone pulse
    useEffect(() => {
        if (status === 'LISTENING') {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(scaleAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
                    Animated.timing(scaleAnim, { toValue: 1.0, duration: 500, useNativeDriver: true })
                ])
            ).start();
        } else {
            scaleAnim.setValue(1);
        }
    }, [status]);

    const steps = [
        { key: 'name', question: t.askName, label: 'Name' },
        { key: 'gender', question: t.askGender, label: 'Gender' },
        { key: 'dob', question: t.askDob, label: 'Date of Birth' }
    ];

    useEffect(() => {
        startStep(0);

        return () => {
            VoiceAssistant.stopSpeaking();
            VoiceAssistant.stopListening();
        };
    }, []);

    const startStep = async (stepIndex) => {
        if (stepIndex >= steps.length) {
            // Finished
            finishOnboarding();
            return;
        }

        setCurrentStep(stepIndex);
        setSpokenText('');
        setStatus('SPEAKING_PROMPT');

        const question = steps[stepIndex].question;
        VoiceAssistant.speak(question);

        // Wait for TTS approx time then start listening
        // Ideally we use Tts.addEventListener('tts-finish') but simplified here
        const delay = language === 'en' ? 2000 : 3500;
        setTimeout(() => startListening(), delay);
    };

    const startListening = async () => {
        setStatus('LISTENING');
        await VoiceAssistant.startListening((text) => {
            setSpokenText(text);
            setStatus('CONFIRMING');
            VoiceAssistant.speak(`${t.didYouSay} ${text}. ${t.isCorrect}?`);
        });
    };

    const handleConfirm = (isConfirmed) => {
        if (isConfirmed) {
            // Save Data
            const currentKey = steps[currentStep].key;
            let value = spokenText;

            // Basic normalization (very simplified)
            if (currentKey === 'gender') {
                const lower = spokenText.toLowerCase();
                if (lower.includes('female') || lower.includes('பெண்')) value = 'Female';
                else if (lower.includes('male') || lower.includes('ஆண்')) value = 'Male';
                else value = 'Other';
            }

            setFormData(prev => ({ ...prev, [currentKey]: value }));

            // Next Step
            startStep(currentStep + 1);
        } else {
            // Retry
            VoiceAssistant.speak(t.retry);
            setTimeout(() => startListening(), 1000);
        }
    };

    const finishOnboarding = () => {
        navigation.replace('FinancialWizard', {
            language,
            personalDetails: formData
        });
    };

    const handleManualTap = () => {
        if (status === 'CONFIRMING') return; // Ignore if confirming
        startListening();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Progress Bar */}
            <View style={styles.progressBar}>
                {steps.map((_, i) => (
                    <View key={i} style={[
                        styles.progressStep,
                        i <= currentStep ? styles.progressActive : styles.progressInactive
                    ]} />
                ))}
            </View>

            <View style={styles.content}>
                {status === 'CONFIRMING' ? (
                    <View style={styles.confirmContainer}>
                        <Text style={styles.confirmTitle}>{t.didYouSay}</Text>
                        <Text style={styles.confirmValue}>"{spokenText}"</Text>

                        <View style={styles.confirmButtons}>
                            <TouchableOpacity
                                style={[styles.btn, styles.btnNo]}
                                onPress={() => handleConfirm(false)}
                            >
                                <MaterialCommunityIcons name="close" size={30} color="#fff" />
                                <Text style={styles.btnText}>{t.no}</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.btn, styles.btnYes]}
                                onPress={() => handleConfirm(true)}
                            >
                                <MaterialCommunityIcons name="check" size={30} color="#fff" />
                                <Text style={styles.btnText}>{t.yes}</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.hintText}>{t.tapToSpeak}</Text>
                    </View>
                ) : (
                    <View style={styles.promptContainer}>
                        <Text style={styles.stepLabel}>Step {currentStep + 1}: {steps[currentStep].label}</Text>
                        <Text style={styles.question}>{steps[currentStep].question}</Text>

                        <TouchableOpacity
                            onPress={handleManualTap}
                            activeOpacity={0.8}
                        >
                            <Animated.View style={[styles.micCircle, { transform: [{ scale: scaleAnim }] }]}>
                                <MaterialCommunityIcons
                                    name="microphone"
                                    size={60}
                                    color={status === 'LISTENING' ? '#fff' : '#ccc'}
                                />
                            </Animated.View>
                        </TouchableOpacity>

                        <Text style={styles.statusText}>
                            {status === 'LISTENING' ? t.listening : t.tapToSpeak}
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF', // Light Mode
    },
    progressBar: {
        flexDirection: 'row',
        padding: 24,
        gap: 8,
    },
    progressStep: {
        flex: 1,
        height: 6,
        borderRadius: 3,
    },
    progressActive: {
        backgroundColor: '#6C5CE7', // Purple active
    },
    progressInactive: {
        backgroundColor: '#E0E0E0', // Light grey inactive
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    promptContainer: {
        alignItems: 'center',
        width: '100%',
    },
    stepLabel: {
        color: '#6C5CE7', // Purple label
        fontSize: 16,
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 16,
        fontWeight: 'bold',
    },
    question: {
        color: '#1a1a1a', // Black text
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 60,
    },
    micCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#6C5CE7', // Keep Purple for brand
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#6C5CE7',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3, // Softer shadow
        shadowRadius: 16,
    },
    statusText: {
        color: '#666', // Grey text
        marginTop: 30,
        fontSize: 18,
    },
    confirmContainer: {
        alignItems: 'center',
        width: '100%',
    },
    confirmTitle: {
        color: '#666', // Grey text
        fontSize: 18,
        marginBottom: 16,
    },
    confirmValue: {
        color: '#1a1a1a', // Black text
        fontSize: 36,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 60,
    },
    confirmButtons: {
        flexDirection: 'row',
        gap: 24,
        marginBottom: 40,
    },
    btn: {
        width: 140,
        height: 140,
        borderRadius: 70, // Circle
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    btnYes: {
        backgroundColor: '#00E676',
    },
    btnNo: {
        backgroundColor: '#FF4444',
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 20,
        marginTop: 8,
    },
    hintText: {
        color: '#999',
        marginTop: 20,
    }
});

export default VoiceOnboardingScreen;
