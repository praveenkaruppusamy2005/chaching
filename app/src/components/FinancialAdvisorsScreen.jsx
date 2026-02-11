import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Linking,
    StatusBar,
    SafeAreaView
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const COLORS = {
    background: '#F8FAFC',
    white: '#FFFFFF',
    text: '#0F172A',
    subText: '#64748B',
    primary: '#0F172A', // Dark theme for professionalism
    accent: '#2563EB', // Blue for actions
    success: '#10B981', // WhatsApp green
    border: '#E2E8F0',
    card: '#FFFFFF',
};

// Mock Data
const ADVISORS = [
    {
        id: '1',
        name: 'Amit Verma',
        role: 'Loan Specialist',
        experience: '8+ Years',
        rating: '4.8',
        reviews: 120,
        category: 'Loans',
        phone: '9876543210',
        whatsapp: '919876543210',
        icon: 'bank-transfer',
        iconColor: '#e63946'
    },
    {
        id: '2',
        name: 'Priya Sharma',
        role: 'Investment Advisor',
        experience: '12+ Years',
        rating: '4.9',
        reviews: 215,
        category: 'Investments',
        phone: '9876543211',
        whatsapp: '919876543211',
        icon: 'chart-line',
        iconColor: '#2a9d8f'
    },
    {
        id: '3',
        name: 'Rahul Mehta',
        role: 'Govt Schemes Expert',
        experience: '5+ Years',
        rating: '4.7',
        reviews: 89,
        category: 'Govt Schemes',
        phone: '9876543212',
        whatsapp: '919876543212',
        icon: 'bank-outline',
        iconColor: '#e76f51'
    },
    {
        id: '4',
        name: 'Sneha Gupta',
        role: 'Insurance Consultant',
        experience: '10+ Years',
        rating: '4.9',
        reviews: 310,
        category: 'Insurance',
        phone: '9876543213',
        whatsapp: '919876543213',
        icon: 'shield-check-outline',
        iconColor: '#457b9d'
    },
    {
        id: '5',
        name: 'Vikram Singh',
        role: 'Tax Planner',
        experience: '15+ Years',
        rating: '5.0',
        reviews: 150,
        category: 'Tax',
        phone: '9876543214',
        whatsapp: '919876543214',
        icon: 'file-document-edit-outline',
        iconColor: '#1d3557'
    },
];

const CATEGORIES = ['All', 'Loans', 'Investments', 'Insurance', 'Govt Schemes', 'Tax'];

const FinancialAdvisorsScreen = () => {
    const [selectedCategory, setSelectedCategory] = useState('All');

    const filteredAdvisors = selectedCategory === 'All'
        ? ADVISORS
        : ADVISORS.filter(advisor => advisor.category === selectedCategory);

    const handleCall = (phone) => {
        Linking.openURL(`tel:${phone}`);
    };

    const handleWhatsApp = (whatsapp) => {
        Linking.openURL(`whatsapp://send?phone=${whatsapp}`);
    };

    const renderAdvisorCard = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={[styles.avatarContainer, { backgroundColor: `${item.iconColor}15` }]}>
                    <Text style={[styles.avatarText, { color: item.iconColor }]}>{item.name.charAt(0)}</Text>
                </View>
                <View style={styles.infoContainer}>
                    <View style={styles.nameRow}>
                        <Text style={styles.name}>{item.name}</Text>
                        <MaterialCommunityIcons name="check-decagram" size={16} color={COLORS.accent} />
                    </View>
                    <Text style={styles.role}>{item.role}</Text>
                    <View style={styles.statsRow}>
                        <View style={styles.stat}>
                            <MaterialCommunityIcons name="briefcase-clock-outline" size={14} color={COLORS.subText} />
                            <Text style={styles.statText}>{item.experience}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.stat}>
                            <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                            <Text style={styles.statText}>{item.rating} ({item.reviews})</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.callButton]}
                    onPress={() => handleCall(item.phone)}
                >
                    <MaterialCommunityIcons name="phone" size={18} color={COLORS.primary} />
                    <Text style={styles.callButtonText}>Call Now</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.whatsappButton]}
                    onPress={() => handleWhatsApp(item.whatsapp)}
                >
                    <MaterialCommunityIcons name="whatsapp" size={18} color={COLORS.white} />
                    <Text style={styles.whatsappButtonText}>WhatsApp</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Connect with Experts</Text>
                <Text style={styles.headerSubtitle}>Get verified financial advice instantly</Text>
            </View>

            {/* Category Filter */}
            <View style={styles.filterContainer}>
                <FlatList
                    data={CATEGORIES}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterList}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.filterChip,
                                selectedCategory === item && styles.filterChipSelected
                            ]}
                            onPress={() => setSelectedCategory(item)}
                        >
                            <Text style={[
                                styles.filterText,
                                selectedCategory === item && styles.filterTextSelected
                            ]}>
                                {item}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* Advisor List */}
            <FlatList
                data={filteredAdvisors}
                keyExtractor={(item) => item.id}
                renderItem={renderAdvisorCard}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="account-search-outline" size={48} color={COLORS.subText} />
                        <Text style={styles.emptyText}>No advisors found in this category.</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: 24,
        paddingBottom: 16,
        backgroundColor: COLORS.white,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
        color: COLORS.subText,
    },
    filterContainer: {
        backgroundColor: COLORS.white,
        paddingBottom: 16,
    },
    filterList: {
        paddingHorizontal: 24,
        gap: 8,
    },
    filterChip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterChipSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.subText,
    },
    filterTextSelected: {
        color: COLORS.white,
    },
    listContent: {
        padding: 20,
        gap: 16,
        paddingBottom: 100, // Safe distance for bottom nav
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 20,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cardHeader: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    avatarContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 2,
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    role: {
        fontSize: 14,
        color: COLORS.subText,
        marginBottom: 6,
        fontWeight: '500',
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: COLORS.subText,
        fontWeight: '600',
    },
    statDivider: {
        width: 1,
        height: 12,
        backgroundColor: COLORS.border,
        marginHorizontal: 8,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 14,
        gap: 8,
    },
    callButton: {
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    whatsappButton: {
        backgroundColor: COLORS.success,
    },
    callButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
    whatsappButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.white,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: COLORS.subText,
        fontWeight: '500',
    },
});

export default FinancialAdvisorsScreen;
