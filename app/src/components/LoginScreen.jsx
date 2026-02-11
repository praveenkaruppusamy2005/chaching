import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Dimensions
} from 'react-native';

const { width, height } = Dimensions.get('window');

const COLORS = {
    background: '#FFFFFF',
    text: '#000000',
    subText: '#666666',
    inputBorder: '#E5E7EB',
    inputBg: '#FFFFFF',
    primaryBtn: '#000000',
    primaryBtnText: '#FFFFFF',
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

const LoginScreen = ({ navigation, t }) => {
    const [mobileNumber, setMobileNumber] = useState('');

    const handleLogin = () => {
        if (mobileNumber.length === 10) {
            // Simulate check - if number is "9999999999", go to Register, else assume exists
            if (mobileNumber === '9999999999') {
                navigation.navigate('Register', { mobileNumber });
            } else {
                // Proceed to Personal Details directly (simulating existing user)
                navigation.navigate('PersonalDetails', { mobileNumber });
            }
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

            {/* Background Ambient Blurs */}
            <View style={styles.topBlurContainer}>
                <GradientBlurCircle color="#C084FC" size={300} x={width} y={0} opacity={0.6} />
                <GradientBlurCircle color="#60A5FA" size={250} x={width - 50} y={80} opacity={0.5} />
            </View>

            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Enter your mobile number to login</Text>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Mobile Number</Text>
                        <View style={styles.phoneInputContainer}>
                            <Text style={styles.countryCode}>+91</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter mobile number"
                                keyboardType="phone-pad"
                                maxLength={10}
                                value={mobileNumber}
                                onChangeText={setMobileNumber}
                                placeholderTextColor="#999"
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, mobileNumber.length < 10 && styles.disabledButton]}
                        disabled={mobileNumber.length < 10}
                        onPress={handleLogin}
                    >
                        <Text style={styles.primaryButtonText}>Continue</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register', { mobileNumber })} style={styles.footerLink}>
                        <Text style={styles.footerText}>Don't have an account? <Text style={styles.linkText}>Register</Text></Text>
                    </TouchableOpacity>
                </View>
            </View>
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
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 80,
    },
    header: {
        marginBottom: 40,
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
    },
    formContainer: {
        marginTop: 20,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderWidth: 1.5,
        borderColor: COLORS.inputBorder,
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    countryCode: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        marginRight: 12,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
    },
    primaryButton: {
        backgroundColor: COLORS.primaryBtn,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 10,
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
    footerLink: {
        marginTop: 24,
        alignItems: 'center',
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
});

export default LoginScreen;
