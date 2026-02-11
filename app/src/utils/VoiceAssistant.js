import Tts from 'react-native-tts';
import { Platform, PermissionsAndroid } from 'react-native';
import AudioRecord from 'react-native-audio-record';
import AsyncStorage from '@react-native-async-storage/async-storage';

class VoiceAssistant {
    constructor() {
        this.isListening = false;
        this.onResultCallback = null;
        this.currentLanguage = 'en-IN';
        this.audioFile = null;

        // Initialize TTS
        if (Tts) {
            try {
                Tts.setDefaultLanguage('en-IN');
                Tts.setDefaultRate(0.5);
                Tts.setDefaultPitch(1.0);
            } catch (e) {
                console.warn("TTS Init Error:", e);
            }
        }

        // Initialize Audio Recorder
        const options = {
            sampleRate: 16000,
            channels: 1,
            bitsPerSample: 16,
            audioSource: 6, // VOICE_RECOGNITION
            wavFile: 'voice_recording.wav'
        };
        AudioRecord.init(options);
    }

    setLanguage(langCode) {
        const localeMap = {
            'en': 'en-IN',
            'hi': 'hi-IN',
            'ta': 'ta-IN',
            'te': 'te-IN',
            'kn': 'kn-IN',
            'ml': 'ml-IN',
            'gu': 'gu-IN',
            'mr': 'mr-IN',
            'bn': 'bn-IN',
            'pa': 'pa-IN',
            'or': 'or-IN',
            'ur': 'ur-IN'
        };

        const locale = localeMap[langCode] || 'en-IN';
        this.currentLanguage = locale;

        if (Tts) {
            try { Tts.setDefaultLanguage(locale); } catch (e) { console.warn('TTS Set Lang Error', e); }
        }
        console.log(`VoiceAssistant set to ${locale}`);
    }

    // --- TTS ---
    async speak(text) {
        if (!text) return;

        try {
            // Ensure TTS is initialized before speaking
            await Tts.getInitStatus();
            Tts.stop();
            Tts.speak(text);
        } catch (error) {
            console.error('❌ TTS Error:', error);
            // If TTS fails, we might try re-initializing or just log it
            Tts.getInitStatus().then(() => {
                Tts.speak(text);
            }).catch(e => console.error('TTS Init Failed', e));
        }
    }

    async waitForTts() {
        if (!Tts) return;
        try {
            await Tts.getInitStatus();
        } catch (e) {
            if (e.code === 'no_engine') {
                Tts.requestInstallEngine();
                throw e;
            }
        }
    }

    stopSpeaking() {
        if (!Tts) return;
        try { Tts.stop(); } catch (e) { }
    }

    // --- Voice Input with Backend Server ---
    async startListening(onResult) {
        this.onResultCallback = onResult;

        const lang = this.currentLanguage || 'en-IN';
        console.log(`🎤 Starting Voice Listening in: ${lang}`);

        // Request microphone permission
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    console.log("Microphone permission denied");
                    return;
                }
            } catch (err) {
                console.warn(err);
                return;
            }
        }

        try {
            // Start recording from microphone
            AudioRecord.start();
            this.isListening = true;
            console.log('🎤 Recording started - speak now!');

            // Auto-stop after 5 seconds
            setTimeout(() => {
                if (this.isListening) {
                    this.stopListening();
                }
            }, 5000);

        } catch (e) {
            console.error("Voice Start Error:", e);
            this.isListening = false;
        }
    }

    async stopListening() {
        if (!this.isListening) return;

        try {
            // Stop recording and get audio file
            const audioFile = await AudioRecord.stop();
            this.isListening = false;
            console.log('🎤 Recording stopped:', audioFile);

            // Send to backend server
            await this.sendToBackend(audioFile);

        } catch (e) {
            console.error("Voice Stop Error:", e);
            this.isListening = false;
        }
    }

    async sendToBackend(audioFile) {
        try {
            console.log('📤 Sending audio to backend server...');

            // Create FormData with audio file
            const formData = new FormData();
            const fileUri = Platform.OS === 'android' ? `file://${audioFile}` : audioFile;

            formData.append('audio', {
                uri: fileUri,
                type: 'audio/wav',
                name: 'voice_recording.wav',
            });
            formData.append('language_code', this.currentLanguage);

            // 1. Get Speech-to-Text
            const sttResponse = await fetch('http://10.175.163.201:3000/api/speech-to-text', {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' },
            });

            const sttData = await sttResponse.json();
            if (!sttData.success || !sttData.transcript) {
                console.error('❌ STT Error:', sttData.error);
                return;
            }

            const transcript = sttData.transcript;
            console.log('✅ Transcription:', transcript);
            if (this.onResultCallback) this.onResultCallback(transcript);

            // 2. Chat with AI (Contextual)
            const userProfileJson = await AsyncStorage.getItem('user_profile');
            const userProfile = userProfileJson ? JSON.parse(userProfileJson) : {};

            console.log('📤 Sending to AI Chat...');
            const chatResponse = await fetch('http://10.175.163.201:3000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    query: transcript,
                    userProfile: userProfile
                })
            });

            const chatData = await chatResponse.json();
            if (chatData.success && chatData.reply) {
                console.log('🤖 AI Reply:', chatData.reply);
                this.speak(chatData.reply);
            } else {
                console.error('❌ Chat Error:', chatData.error);
            }

        } catch (error) {
            console.error('❌ Backend request error:', error);
        }
    }

    destroy() {
        this.isListening = false;
        try {
            AudioRecord.stop();
        } catch (e) { }
        if (Tts) Tts.stop();
    }
}

export default new VoiceAssistant();
