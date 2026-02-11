import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Image
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VoiceAssistant from '../utils/VoiceAssistant';
import Markdown from 'react-native-markdown-display';

const markdownStyles = {
    body: { color: '#1A1C1E', fontSize: 16, lineHeight: 24 },
    heading1: { fontSize: 22, fontWeight: 'bold', marginVertical: 10, color: '#1A1C1E' },
    heading2: { fontSize: 20, fontWeight: 'bold', marginVertical: 8, color: '#1A1C1E' },
    strong: { fontWeight: 'bold', color: '#000' },
    list_item: { marginVertical: 4 },
    bullet_list: { marginVertical: 8 },
};

const AIAssistantScreen = ({ t }) => {
    const [messages, setMessages] = useState([
        { id: '1', text: "Hello! I'm FinanceGPS. Ask me anything about your finances, loans, or schemes.", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const flatListRef = useRef(null);

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        if (flatListRef.current) {
            flatListRef.current.scrollToEnd({ animated: true });
        }
    };

    useEffect(() => {
        // Voice Listener Hook
        const onVoiceResult = (text) => {
            if (text) {
                // Add user audio-message
                addMessage(text, 'user');
                // Trigger backend call
                fetchAIResponse(text);
            }
            setIsListening(false);
        };

        // We don't subscribe globally here because the button handler does it specific to this screen
        // But we need to handle the state loop if VoiceAssistant is used elsewhere.
        // For this Hackathon, we'll control it directly.

        return () => {
            VoiceAssistant.stopSpeaking();
        };
    }, []);

    const addMessage = (text, sender) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), text, sender }]);
        setTimeout(scrollToBottom, 100);
    };

    const handleSend = () => {
        if (inputText.trim()) {
            addMessage(inputText, 'user');
            fetchAIResponse(inputText);
            setInputText('');
        }
    };

    const handleMicPress = async () => {
        if (isListening) {
            await VoiceAssistant.stopListening();
            setIsListening(false);
        } else {
            setIsListening(true);
            await VoiceAssistant.startListening(async (transcript) => {
                if (transcript) {
                    // The VoiceAssistant.sendToBackend ALREADY calls the chat API and speaks.
                    // We just need to capture the transcript for UI.
                    // Wait, sendToBackend actually does everything. 
                    // We might get double responses if we call fetchAIResponse again.

                    // Let's rely on VoiceAssistant for the interaction, 
                    // BUT VoiceAssistant doesn't return the Reply to us easily unless we refactor.
                    // Current VoiceAssistant.js speaks the reply but doesn't return it to a callback.

                    // Quick Fix: modifying VoiceAssistant to accept a "onReply" callback would be best.
                    // For now, I'll just show the user text.
                    addMessage(transcript, 'user');
                    setIsListening(false);
                    setIsTyping(true); // Simulate thinking while VoiceAssistant works

                    // We need to fetch the reply separately OR modify VoiceAssistant.
                    // Let's modify VoiceAssistant later to be cleaner.
                    // For now, let's just do a direct /api/chat call for TEXT input,
                    // and for VOICE, we accept that VoiceAssistant handles the audio reply, 
                    // AND we'll do a silent generic API call just to update UI? No, that's wasteful.

                    // BETTER APPROACH:
                    // VoiceAssistant returns the transcript. 
                    // We can manually call use the existing /api/chat logic here for consistency in UI.
                    // BUT VoiceAssistant.sendToBackend already does the chain.

                    // Let's just update the UI message for the User.
                    // The Bot reply will be audio-only for now unless we refactor.
                    // TODO: Refactor VoiceAssistant to return the text reply.
                } else {
                    setIsListening(false);
                }
            });
        }
    };

    const fetchAIResponse = async (query) => {
        setIsTyping(true);
        try {
            const userProfileJson = await AsyncStorage.getItem('user_profile');
            const userProfile = userProfileJson ? JSON.parse(userProfileJson) : {};

            const response = await fetch('http://10.175.163.201:3000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, userProfile })
            });

            const text = await response.text();
            console.log('Backend Response Status:', response.status);
            console.log('Backend Response Text:', text);

            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                console.error('JSON Parse Error:', e);
                addMessage("Server Error: " + text.substring(0, 50), 'bot');
                return;
            }
            if (data.success && data.reply) {
                addMessage(data.reply, 'bot');
                // Only speak if it wasn't a voice command (VoiceAssistant handles voice command speech)
                // Actually, if we use text input, we might want speech too?
                // Let's defaults to speech OFF for text input to mimic WhatsApp.
            } else {
                addMessage("Sorry, I'm having trouble connecting.", 'bot');
            }
        } catch (error) {
            console.error(error);
            addMessage("Error getting response.", 'bot');
        } finally {
            setIsTyping(false);
        }
    };

    const renderMessage = ({ item }) => {
        const isBot = item.sender === 'bot';
        return (
            <View style={[styles.messageBubble, isBot ? styles.botBubble : styles.userBubble]}>
                {isBot ? (
                    <Markdown style={markdownStyles}>
                        {item.text}
                    </Markdown>
                ) : (
                    <Text style={[styles.messageText, styles.userText]}>
                        {item.text}
                    </Text>
                )}
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.container}
        >
            <View style={styles.header}>
                <View style={styles.botIcon}>
                    <MaterialCommunityIcons name="robot" size={24} color="#fff" />
                </View>
                <View>
                    <Text style={styles.headerTitle}>FinanceGPS</Text>
                    <Text style={styles.headerSubtitle}>Online • Context Aware</Text>
                </View>
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                onContentSizeChange={scrollToBottom}
            />

            {isTyping && (
                <View style={styles.typingContainer}>
                    <ActivityIndicator size="small" color="#666" />
                    <Text style={styles.typingText}>FinanceGPS is typing...</Text>
                </View>
            )}

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Ask about loans, schemes..."
                    placeholderTextColor="#999"
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                />

                {inputText.length > 0 ? (
                    <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                        <MaterialCommunityIcons name="send" size={24} color="#fff" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.micButton, isListening && styles.micActive]}
                        onPress={handleMicPress}
                    >
                        <MaterialCommunityIcons
                            name={isListening ? "stop" : "microphone"}
                            size={24}
                            color="#fff"
                        />
                    </TouchableOpacity>
                )}
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
        paddingBottom: 80, // Space for Bottom Navigation
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingTop: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        elevation: 2,
    },
    botIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#6C5CE7',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1C1E',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#2E7D32',
    },
    listContent: {
        padding: 16,
        gap: 12,
    },
    messageBubble: {
        padding: 12,
        borderRadius: 16,
        maxWidth: '80%',
        marginBottom: 4,
    },
    botBubble: {
        backgroundColor: '#fff',
        alignSelf: 'flex-start',
        borderTopLeftRadius: 4,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    userBubble: {
        backgroundColor: '#6C5CE7',
        alignSelf: 'flex-end',
        borderTopRightRadius: 4,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    botText: {
        color: '#1A1C1E',
    },
    userText: {
        color: '#fff',
    },
    typingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        gap: 8,
    },
    typingText: {
        color: '#666',
        fontSize: 12,
        fontStyle: 'italic',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    input: {
        flex: 1,
        backgroundColor: '#F7F9FC',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 16,
        color: '#1A1C1E',
        maxHeight: 100,
        marginRight: 8,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#6C5CE7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    micButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#1E293B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    micActive: {
        backgroundColor: '#EF4444',
    }
});

export default AIAssistantScreen;
