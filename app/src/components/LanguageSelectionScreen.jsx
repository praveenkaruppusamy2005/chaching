import React from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    StatusBar,
    FlatList,
    Dimensions,
    PermissionsAndroid,
    Platform,
} from 'react-native';
import { languages } from '../utils/translations';

import VoiceAssistant from '../utils/VoiceAssistant';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2; // 2 columns with proper spacing

const LanguageSelectionScreen = ({ onSelectLanguage }) => {
    const [selectedLang, setSelectedLang] = React.useState('en');

    React.useEffect(() => {
        // Speak prompt on mount
        VoiceAssistant.speak('Please select your language to process further');
    }, []);

    const handleSelect = async (code) => {
        setSelectedLang(code);

        // Request Permission immediately after selection
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
                    {
                        title: "Microphone Permission",
                        message: "App needs access to your microphone for Voice Assistant feature.",
                        buttonNeutral: "Ask Me Later",
                        buttonNegative: "Cancel",
                        buttonPositive: "OK"
                    }
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    console.log("Microphone permission denied");
                    // Proceed anyway? Or stop? 
                    // Proceeding allows manual mode at least. 
                    // Voice mode might fail or prompt again later.
                }
            } catch (err) {
                console.warn(err);
            }
        }

        // Small delay for visual feedback
        setTimeout(() => onSelectLanguage(code), 200);
    };

    const renderLanguageItem = ({ item }) => {
        const isSelected = selectedLang === item.code;
        return (
            <TouchableOpacity
                style={[
                    styles.langCard,
                    isSelected && styles.langCardSelected
                ]}
                activeOpacity={0.7}
                onPress={() => handleSelect(item.code)}
            >
                <Text style={[
                    styles.langNative,
                    isSelected && styles.langNativeSelected
                ]}>{item.native}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

            <View style={styles.header}>
                <Text style={styles.title}>Choose language</Text>
                <Text style={styles.subtitle}>Please select a language to process further</Text>
            </View>

            <FlatList
                data={languages}
                renderItem={renderLanguageItem}
                keyExtractor={item => item.code}
                numColumns={2}
                contentContainerStyle={styles.grid}
                columnWrapperStyle={styles.columnWrapper}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: 24,
        paddingTop: 20,
        paddingBottom: 30,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    grid: {
        paddingHorizontal: 24,
        paddingBottom: 24,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    langCard: {
        width: CARD_WIDTH,
        height: 56,
        backgroundColor: '#f0f0f5',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    langCardSelected: {
        backgroundColor: '#6C5CE7',
        borderColor: '#6C5CE7',
    },
    langNative: {
        fontSize: 16,
        fontWeight: '300',
        color: '#333',
    },
    langNativeSelected: {
        color: '#fff',
        fontWeight: '400',
    },
});

export default LanguageSelectionScreen;
