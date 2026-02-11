import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Alert,
    Dimensions,
    ActivityIndicator,
    SafeAreaView
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const COLORS = {
    primary: '#1d3557',
    secondary: '#457b9d',
    background: '#F1F5F9',
    white: '#FFFFFF',
    text: '#1e293b',
    subText: '#64748b',
    border: '#cbd5e1',
    success: '#10b981',
    error: '#ef4444',
    cardBg: '#ffffff',
};

const ProfileSection = ({ title, icon, children }) => (
    <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
                <MaterialCommunityIcons name={icon} size={20} color={COLORS.white} />
            </View>
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <View style={styles.sectionContent}>
            {children}
        </View>
    </View>
);

const DetailRow = ({ label, value, icon, isEditing, onChangeText, keyboardType = 'default' }) => (
    <View style={styles.detailRow}>
        <View style={styles.labelContainer}>
            <MaterialCommunityIcons name={icon} size={18} color={COLORS.subText} style={{ marginRight: 8 }} />
            <Text style={styles.label}>{label}</Text>
        </View>
        {isEditing ? (
            <TextInput
                style={styles.input}
                value={String(value || '')}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                placeholder={`Enter ${label}`}
                placeholderTextColor="#94a3b8"
            />
        ) : (
            <Text style={styles.value}>{value || '-'}</Text>
        )}
    </View>
);

const UserProfileScreen = ({ t }) => {
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState({
        personal: {},
        financial: {}
    });
    const [originalProfile, setOriginalProfile] = useState(null);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const json = await AsyncStorage.getItem('user_profile');
            if (json) {
                const data = JSON.parse(json);
                setProfile(data);
                setOriginalProfile(data);
            }
        } catch (error) {
            console.error('Error loading profile:', error);
            Alert.alert('Error', 'Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            // Basic Validation
            if (!profile.personal.name) {
                Alert.alert('Validation Error', 'Name is required');
                return;
            }

            // Save to AsyncStorage
            await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
            setOriginalProfile(profile);
            setIsEditing(false);
            Alert.alert('Success', 'Profile updated successfully!');

            // Optional: Trigger a global state update if needed, but for now local state is fine
            // We might need to notify LandingScreen to update the header name, but that requires a callback/context
        } catch (error) {
            console.error('Error saving profile:', error);
            Alert.alert('Error', 'Failed to save changes');
        }
    };

    const handleCancel = () => {
        setProfile(originalProfile);
        setIsEditing(false);
    };

    const updatePersonal = (key, value) => {
        setProfile(prev => ({
            ...prev,
            personal: { ...prev.personal, [key]: value }
        }));
    };

    const updateFinancial = (key, value) => {
        setProfile(prev => ({
            ...prev,
            financial: { ...prev.financial, [key]: value }
        }));
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>
                        {profile.personal?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Text>
                </View>
                <Text style={styles.headerName}>{profile.personal?.name || 'User'}</Text>
                <Text style={styles.headerRole}>
                    {profile.financial?.occupation || 'Occupation Not Set'}
                </Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <ProfileSection title="Personal Details" icon="account-details">
                    <DetailRow
                        label="Full Name"
                        value={profile.personal?.name}
                        icon="account"
                        isEditing={isEditing}
                        onChangeText={(text) => updatePersonal('name', text)}
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Date of Birth" // Ideally this should be a DatePicker, but simplified text input matches current wizard format (DD / MM / YYYY)
                        value={profile.personal?.dob}
                        icon="calendar"
                        isEditing={isEditing}
                        onChangeText={(text) => updatePersonal('dob', text)}
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Gender" // Ideally Picker
                        value={profile.personal?.gender}
                        icon="gender-male-female"
                        isEditing={isEditing}
                        onChangeText={(text) => updatePersonal('gender', text)}
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Location"
                        value={profile.personal?.location}
                        icon="map-marker"
                        isEditing={isEditing}
                        onChangeText={(text) => updatePersonal('location', text)}
                    />
                </ProfileSection>

                <ProfileSection title="Financial Profile" icon="finance">
                    <DetailRow
                        label="Occupation"
                        value={profile.financial?.occupation}
                        icon="briefcase"
                        isEditing={isEditing}
                        onChangeText={(text) => updateFinancial('occupation', text)}
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Monthly Income"
                        value={profile.financial?.income}
                        icon="currency-inr"
                        isEditing={isEditing}
                        onChangeText={(text) => updateFinancial('income', text)}
                        keyboardType="numeric"
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Monthly Expense"
                        value={profile.financial?.expense}
                        icon="cart-outline"
                        isEditing={isEditing}
                        onChangeText={(text) => updateFinancial('expense', text)}
                        keyboardType="numeric"
                    />
                    <View style={styles.divider} />
                    <DetailRow
                        label="Existing EMI"
                        value={profile.financial?.emi}
                        icon="bank-transfer"
                        isEditing={isEditing}
                        onChangeText={(text) => updateFinancial('emi', text)}
                        keyboardType="numeric"
                    />
                </ProfileSection>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Floating Action Button / Edit Bar */}
            <View style={styles.bottomBar}>
                {isEditing ? (
                    <View style={styles.editActions}>
                        <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={handleCancel}>
                            <MaterialCommunityIcons name="close" size={20} color={COLORS.text} />
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={handleSave}>
                            <MaterialCommunityIcons name="check" size={20} color={COLORS.white} />
                            <Text style={styles.saveButtonText}>Save Changes</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity style={styles.editFloatingButton} onPress={() => setIsEditing(true)}>
                        <MaterialCommunityIcons name="pencil" size={24} color={COLORS.white} />
                        <Text style={styles.editButtonText}>Edit Profile</Text>
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 32,
        backgroundColor: COLORS.white,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
        zIndex: 10,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    avatarText: {
        fontSize: 36,
        color: COLORS.white,
        fontWeight: 'bold',
    },
    headerName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 4,
    },
    headerRole: {
        fontSize: 14,
        color: COLORS.subText,
        fontWeight: '500',
    },
    scrollContent: {
        padding: 20,
        paddingTop: 24,
    },
    sectionContainer: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 20,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#f8fafc',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    sectionIconBox: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: COLORS.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    sectionContent: {
        padding: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    label: {
        fontSize: 14,
        color: COLORS.subText,
        fontWeight: '500',
    },
    value: {
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '600',
        flex: 1.5,
        textAlign: 'right',
    },
    input: {
        flex: 1.5,
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '600',
        textAlign: 'right',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.secondary,
        paddingBottom: 4,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
    },
    bottomBar: {
        position: 'absolute',
        bottom: 90, // Above typical bottom nav
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    editFloatingButton: {
        flexDirection: 'row',
        backgroundColor: COLORS.primary,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    editButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8,
    },
    editActions: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        gap: 16,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cancelButton: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
    },
    cancelButtonText: {
        color: COLORS.text,
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8,
    },
    saveButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8,
    },
});

export default UserProfileScreen;
