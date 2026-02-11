import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions, StatusBar, Animated } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { translations } from '../utils/translations';
import VoiceAssistant from '../utils/VoiceAssistant';

const { width, height } = Dimensions.get('window');

const COLORS = {
    background: '#FFFFFF',
    text: '#000000',
    subText: '#666666',
    purpleAccent: '#C084FC',
    blueAccent: '#60A5FA',
    pinkAccent: '#F472B6',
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

const ModeSelectionScreen = ({ route, navigation }) => {
    const { language = 'en' } = route.params || {};
    const t = translations[language] || translations['en'];

    React.useEffect(() => {
        // Speak instruction on mount
        VoiceAssistant.setLanguage(language);
        VoiceAssistant.speak(t.chooseMode + ". " + t.voiceNote);
    }, [language]);

    const handleSelect = (mode) => {
        // Stop any current speech
        VoiceAssistant.stopSpeaking();

        if (mode === 'voice') {
            navigation.navigate('VoiceOnboarding', { language });
        } else {
            navigation.navigate('PersonalDetails', {
                language,
                mode: 'manual'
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

            {/* Background Ambient Blurs - Mesh Gradient Simulation */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color={COLORS.purpleAccent} size={300} x={width} y={0} opacity={0.6} />
                <GradientBlurCircle color={COLORS.blueAccent} size={250} x={width - 50} y={80} opacity={0.5} />
                <GradientBlurCircle color={COLORS.pinkAccent} size={200} x={width - 100} y={-20} opacity={0.4} />
            </View>

            <View style={styles.contentContainer}>
                <View style={styles.header}>
                    <Text style={styles.title}>{t.chooseMode}</Text>
                    <Text style={styles.subtitle}>{t.voiceNote}</Text>
                </View>

                <View style={styles.cardContainer}>
                    {/* Voice Mode Card */}
                    <TouchableOpacity
                        style={[styles.card, styles.voiceCard]}
                        activeOpacity={0.9}
                        onPress={() => handleSelect('voice')}
                    >
                        <View style={styles.iconContainerVoice}>
                            <MaterialCommunityIcons name="microphone" size={48} color="#fff" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitleVoice}>{t.voiceMode}</Text>
                            <Text style={styles.cardDescVoice}>Recommended for fast filling</Text>
                        </View>
                        <View style={styles.badgeVoice}>
                            <Text style={styles.badgeTextVoice}>Fast</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Manual Mode Card */}
                    <TouchableOpacity
                        style={[styles.card, styles.manualCard]}
                        activeOpacity={0.9}
                        onPress={() => handleSelect('manual')}
                    >
                        <View style={styles.iconContainerManual}>
                            <MaterialCommunityIcons name="keyboard-outline" size={48} color="#333" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitleManual}>{t.manualMode}</Text>
                            <Text style={styles.cardDescManual}>Type details manually</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    topBlurContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.4,
        overflow: 'hidden',
        backgroundColor: '#F3E8FF', // Light purple base
    },
    contentContainer: {
        flex: 1,
        marginTop: 100, // Push down content
        paddingHorizontal: 24,
    },
    header: {
        marginBottom: 30,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        maxWidth: '80%',
    },
    cardContainer: {
        gap: 20,
    },
    card: {
        borderRadius: 24,
        padding: 24,
        height: 160,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 8, // Higher elevation for premium feel
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    voiceCard: {
        backgroundColor: '#6C5CE7', // Punchy Purple
    },
    manualCard: {
        backgroundColor: '#fff',
    },
    iconContainerVoice: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    iconContainerManual: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    cardContent: {
        flex: 1,
    },
    cardTitleVoice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    cardDescVoice: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
    cardTitleManual: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    cardDescManual: {
        fontSize: 14,
        color: '#666',
    },
    badgeVoice: {
        position: 'absolute',
        top: 20,
        right: 20,
        backgroundColor: '#00E676', // Green accent
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeTextVoice: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#000',
        textTransform: 'uppercase',
    },
});

export default ModeSelectionScreen;
