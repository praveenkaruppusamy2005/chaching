
import React from 'react';
import {
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    TextInput,
    Modal,
    Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const ICONS = {
    scan: 'https://img.icons8.com/material-outlined/48/1a73e8/qr-code.png',
    contacts: 'https://img.icons8.com/material-outlined/48/1a73e8/contacts.png',
    phone: 'https://img.icons8.com/material-outlined/48/1a73e8/iphone--v1.png',
    bank: 'https://img.icons8.com/material-outlined/48/1a73e8/bank-building.png',
    search: 'https://img.icons8.com/material-outlined/24/5f6368/search.png',
    simulation: 'https://img.icons8.com/material-outlined/48/1a73e8/student-male--v1.png',
    scan_white: 'https://img.icons8.com/material-outlined/24/ffffff/qr-code.png',
    govt: 'https://img.icons8.com/external-flat-icons-inmotus-design/67/external-Government-government-flat-icons-inmotus-design.png',
    ai: 'https://img.icons8.com/fluency/48/sparkling.png',
    loan: 'https://img.icons8.com/fluency/48/speedometer.png',
};

const HomeScreen = ({ onStartSimulation, onNavigateScan, onNavigateContacts, onNavigatePhone, onNavigateBank, t }) => {
    const [showTutorial, setShowTutorial] = React.useState(true);

    const renderTutorial = () => (
        <Modal transparent visible={showTutorial} animationType="fade">
            <TouchableOpacity
                style={styles.tutorialOverlay}
                activeOpacity={1}
                onPress={() => setShowTutorial(false)}
            >
                {/* Spotlight Hole Simulation (Visual trickery) */}
                <View style={[styles.spotlight, { top: 380 }]} />

                {/* Arrow and Text */}
                <View style={[styles.tutorialContent, { top: 300 }]}>
                    <Text style={styles.tutorialText}>{t.tutorialText}</Text>
                    <Text style={styles.tutorialArrow}>↓</Text>
                </View>

                <View style={styles.tutorialButton}>
                    <Text style={styles.tutorialButtonText}>{t.gotIt}</Text>
                </View>
            </TouchableOpacity>
        </Modal>
    );
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1a73e8" />

            {/* Top Section Blue Background */}
            <View style={styles.topSection}>
                {/* User Profile & Header */}
                <View style={styles.headerRow}>
                    <View style={styles.userInfo}>
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>M</Text>
                        </View>
                        <View style={styles.userDetails}>
                            <Text style={styles.userName}>Rajesh Kumar</Text>
                            <Text style={styles.userUpi}>rajesh@okaxis</Text>
                        </View>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Image source={{ uri: ICONS.search }} style={styles.searchIconImg} />
                    <TextInput
                        placeholder={t.people}
                        placeholderTextColor="#666"
                        style={styles.searchInput}
                    />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Payment Options Grid */}
                <View style={styles.gridContainer}>
                    <TouchableOpacity style={styles.gridItem} onPress={onNavigateScan}>
                        <Image source={{ uri: ICONS.scan }} style={styles.gridIconImg} />
                        <Text style={styles.gridLabel}>{t.scanQr}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.gridItem} onPress={onNavigateContacts}>
                        <Image source={{ uri: ICONS.contacts }} style={styles.gridIconImg} />
                        <Text style={styles.gridLabel}>{t.payContacts}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.gridItem} onPress={onNavigatePhone}>
                        <Image source={{ uri: ICONS.phone }} style={styles.gridIconImg} />
                        <Text style={styles.gridLabel}>{t.payPhone}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.gridItem} onPress={onNavigateBank}>
                        <Image source={{ uri: ICONS.bank }} style={styles.gridIconImg} />
                        <Text style={styles.gridLabel}>{t.bankTransfer}</Text>
                    </TouchableOpacity>
                </View>

                {/* Simulation Action Cards */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t.simAndLearn}</Text>
                </View>

                {/* UPI Simulation Entry */}
                <TouchableOpacity
                    style={styles.simulationCard}
                    onPress={onStartSimulation}
                    activeOpacity={0.8}
                >
                    <View style={styles.simulationContent}>
                        <View style={styles.simulationIconContainer}>
                            <Image source={{ uri: ICONS.simulation }} style={styles.simulationIconImg} />
                        </View>
                        <View style={styles.simulationTextContainer}>
                            <Text style={styles.simulationTitle}>{t.upiSimTitle}</Text>
                            <Text style={styles.simulationSub}>{t.upiSimSub}</Text>
                        </View>

                    </View>
                </TouchableOpacity>


                {/* People Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t.people}</Text>
                </View>
                <View style={styles.peopleRow}>
                    {[1, 2, 3, 4].map((i) => (
                        <View key={i} style={styles.personItem}>
                            <View style={styles.personAvatar}>
                                <Text style={styles.personInit}>{['A', 'R', 'S', 'J'][i - 1]}</Text>
                            </View>
                            <Text style={styles.personName}>{['Alex', 'Rohan', 'Sara', 'John'][i - 1]}</Text>
                        </View>
                    ))}
                </View>

            </ScrollView>
            {/* Bottom Floating Scan Button */}
            <View style={styles.floatingScanContainer}>
                <TouchableOpacity style={styles.floatingScanButton} onPress={onNavigateScan}>
                    <Image source={{ uri: ICONS.scan_white }} style={styles.floatingScanIconImg} />
                    <Text style={styles.floatingScanText}>{t.scanAnyQr}</Text>
                </TouchableOpacity>
            </View>

            {/* AI Assistant FAB */}


            {renderTutorial()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    topSection: {
        backgroundColor: '#1a73e8', // GPay Blue
        paddingBottom: 24,
        paddingHorizontal: 20,
        paddingTop: 12,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff', // White ring
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: '#1a73e8',
        fontWeight: 'bold',
        fontSize: 20,
    },
    userDetails: {
        justifyContent: 'center',
    },
    userName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    userUpi: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 13,
    },
    searchContainer: {
        backgroundColor: '#fff',
        borderRadius: 30, // More rounded pill shape
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
    },
    searchIconImg: {
        width: 22,
        height: 22,
        marginRight: 12,
        opacity: 0.6,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        padding: 0,
        color: '#333',
    },
    scrollContent: {
        paddingBottom: 100, // for floating button
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around', // Better spacing
        padding: 24,
    },
    gridItem: {
        width: '22%',
        alignItems: 'center',
        marginBottom: 24,
    },
    gridIconImg: {
        width: 32,
        height: 32,
        marginBottom: 10,
        tintColor: '#1a73e8',
    },
    gridLabel: {
        fontSize: 12, // Slightly larger
        textAlign: 'center',
        color: '#3c4043',
        fontWeight: '500',
    },

    // Section Headers
    sectionHeader: {
        paddingHorizontal: 24,
        marginTop: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: '600',
        color: '#202124',
        letterSpacing: 0.2,
    },

    // Simulation Card Style - "Action Card"
    simulationCard: {
        marginHorizontal: 20,
        backgroundColor: '#f8f9fa',
        borderRadius: 16,
        padding: 0, // Reset padding for internal layout
        marginBottom: 30,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e8eaed',
    },
    simulationContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#e8f0fe', // Light blue tint
    },
    simulationIconContainer: {
        backgroundColor: '#fff',
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        elevation: 2,
    },
    simulationIconImg: {
        width: 28,
        height: 28,
        tintColor: '#1a73e8',
    },
    simulationTextContainer: {
        flex: 1,
    },
    simulationTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a73e8',
        marginBottom: 4,
    },
    simulationSub: {
        fontSize: 13,
        color: '#444',
        lineHeight: 18,
    },
    simulationArrow: {
        marginLeft: 8,
    },
    arrowText: {
        fontSize: 22,
        color: '#1a73e8',
        fontWeight: '300',
    },

    // People
    peopleRow: {
        flexDirection: 'row',
        paddingHorizontal: 24,
    },
    personItem: {
        alignItems: 'center',
        marginRight: 24,
        width: 56,
    },
    personAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#a5d6a7', // Light green
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },
    personInit: {
        color: '#1b5e20',
        fontSize: 22,
        fontWeight: 'bold',
    },
    personName: {
        fontSize: 13,
        color: '#3c4043',
        textAlign: 'center',
        fontWeight: '500',
    },

    // Floating Button
    floatingScanContainer: {
        position: 'absolute',
        bottom: 30,
        alignSelf: 'center',
    },
    floatingScanButton: {
        backgroundColor: '#1a73e8',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 30,
        elevation: 8,
        shadowColor: '#1a73e8', // Colored shadow
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
    },
    floatingScanIconImg: {
        width: 22,
        height: 22,
        marginRight: 10,
        tintColor: '#fff',
    },
    floatingScanText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16,
        letterSpacing: 0.5,
    },

    // Tutorial Overlay
    tutorialOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    spotlight: {
        position: 'absolute',
        width: width - 32, // Match card width roughly
        height: 100,      // Match card height
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#fff',
        backgroundColor: 'rgba(255,255,255,0.1)',
        // Shadow to simulate glow
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 10,
    },
    tutorialContent: {
        position: 'absolute',
        alignItems: 'center',
    },
    tutorialText: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10,
    },
    tutorialArrow: {
        color: '#fff',
        fontSize: 40,
        fontWeight: 'bold',
        marginTop: -10,
    },
    tutorialButton: {
        position: 'absolute',
        bottom: 100,
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 24,
    },
    tutorialButtonText: {
        color: '#1a73e8',
        fontWeight: 'bold',
        fontSize: 16,
    },

});

export default HomeScreen;
