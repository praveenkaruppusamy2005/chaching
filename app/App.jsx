import React, { useState, useRef } from 'react';
import { StatusBar, useColorScheme, SafeAreaView, Animated, LogBox } from 'react-native';

LogBox.ignoreLogs(['new NativeEventEmitter']); // Ignore noisy warnings from dependencies

import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './src/components/HomeScreen';
import LandingScreen from './src/components/LandingScreen';
import LanguageSelectionScreen from './src/components/LanguageSelectionScreen';
import ModeSelectionScreen from './src/components/ModeSelectionScreen';
import VoiceOnboardingScreen from './src/components/VoiceOnboardingScreen';
import LoanEligibilityScreen from './src/components/LoanEligibilityScreen';
import LoanEligibilityResultScreen from './src/components/LoanEligibilityResultScreen';
import PersonalDetailsScreen from './src/components/PersonalDetailsScreen';
import FinancialWizardScreen from './src/components/FinancialWizardScreen';
import GovtSchemesScreen from './src/components/GovtSchemesScreen';
import LoginScreen from './src/components/LoginScreen';
import RegisterScreen from './src/components/RegisterScreen';
import { translations } from './src/utils/translations';
import { checkLoanEligibility } from './src/utils/loanEligibilityEngine';
import UPISimulationScreen from './src/components/UPISimulationScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [currentScreen, setCurrentScreen] = useState('LanguageSelection');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [userProfile, setUserProfile] = useState(null); // Store user profile data
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [loanInputData, setLoanInputData] = useState(null);
  const [loanResult, setLoanResult] = useState(null);
  const [currentParams, setCurrentParams] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const checkUserSession = async () => {
      try {
        const json = await AsyncStorage.getItem('user_profile');
        if (json) {
          const profile = JSON.parse(json);
          // Only skip onboarding if financial details exist (Wizard completed)
          if (profile.financial) {
            setUserProfile(profile);
            if (profile.language) setSelectedLanguage(profile.language);
            setCurrentScreen('Landing');
          }
        }
      } catch (e) {
        console.error('Failed to load user profile', e);
      } finally {
        setIsLoading(false);
      }
    };
    checkUserSession();
  }, []);

  if (isLoading) return null;

  const backgroundStyle = {
    backgroundColor: isDarkMode ? '#202124' : '#fff', // Material Dark #202124
    flex: 1,
  };

  const navigateTo = (screen, params = {}) => {
    setCurrentScreen(screen);
    setCurrentParams(params);
  };

  const handleCheckEligibility = (inputData) => {
    const result = checkLoanEligibility(
      inputData.income,
      inputData.expenses,
      inputData.existingEMI,
      inputData.loanAmount,
      inputData.tenure
    );
    setLoanInputData(inputData);
    setLoanResult(result);
    setCurrentScreen('LOAN_RESULT');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'LanguageSelection':
        return (
          <LanguageSelectionScreen
            onSelectLanguage={(lang) => {
              setSelectedLanguage(lang);
              navigateTo('ModeSelection', { language: lang });
            }}
          />
        );
      case 'ModeSelection':
        return (
          <ModeSelectionScreen
            navigation={{
              navigate: (screen, params) => {
                // Intercept logic: Mode -> Login
                if (screen === 'VoiceOnboarding' || screen === 'PersonalDetails') {
                  navigateTo('Login', params);
                } else {
                  navigateTo(screen, params);
                }
              }
            }}
            route={{ params: { language: selectedLanguage } }}
          />
        );
      case 'Login':
        return (
          <LoginScreen
            navigation={{
              navigate: (screen, params) => navigateTo(screen, params)
            }}
            t={translations[selectedLanguage]}
          />
        );
      case 'Register':
        return (
          <RegisterScreen
            navigation={{
              navigate: (screen, params) => navigateTo(screen, params)
            }}
            route={{ params: currentParams }}
            t={translations[selectedLanguage]}
          />
        );

      case 'PersonalDetails':
        return (
          <PersonalDetailsScreen
            navigation={{
              navigate: (screen, params) => navigateTo(screen, params)
            }}
            route={{ params: { ...currentParams, language: selectedLanguage } }}
          />
        );
      case 'VoiceOnboarding':
        return (
          <VoiceOnboardingScreen
            navigation={{
              replace: (screen, params) => navigateTo(screen, params), // Allow replace
              navigate: (screen, params) => navigateTo(screen, params)
            }}
            route={{ params: { language: selectedLanguage } }}
          />
        );
      case 'FinancialWizard':
        return (
          <FinancialWizardScreen
            navigation={{
              replace: (screen, params) => {
                // Store profile and navigate to Landing
                if (params?.userProfile) setUserProfile(params.userProfile);
                navigateTo(screen, params);
              },
              goBack: () => navigateTo('PersonalDetails')
            }}
            route={{ params: { language: selectedLanguage, personalDetails: currentParams?.personalDetails } }}
          />
        );
      case 'Landing':
        return (
          <LandingScreen
            onNavigateHome={() => navigateTo('Home')}
            onNavigateLoanEligibility={() => navigateTo('LoanEligibility')}
            onNavigateUPISimulation={() => navigateTo('UPISimulationintro')} // Fixed to go to Intro
            onNavigateGovtSchemes={() => navigateTo('GovtSchemes')}
            onChangeLanguage={() => navigateTo('LanguageSelection')}
            t={translations[selectedLanguage]}
            route={{ params: { userProfile: userProfile || currentParams?.userProfile } }}
          />
        );
      case 'Home':
        return (
          <HomeScreen
            onStartSimulation={() => navigateTo('UPI_SIMULATION', { initialStep: 'SCAN' })}
            onNavigateScan={() => navigateTo('UPI_SIMULATION', { initialStep: 'SCAN' })}
            onNavigateContacts={() => navigateTo('UPI_SIMULATION', { initialStep: 'CONTACTS' })}
            onNavigatePhone={() => navigateTo('UPI_SIMULATION', { initialStep: 'AMOUNT' })} // Simulating Phone Pay as direct amount
            onNavigateBank={() => navigateTo('UPI_SIMULATION', { initialStep: 'AMOUNT' })} // Simulating Bank as direct amount
            t={translations[selectedLanguage]}
          />
        );
      case 'LoanEligibility':
        return (
          <LoanEligibilityScreen
            onBack={() => navigateTo('Landing')}
            onCheckEligibility={handleCheckEligibility}
            t={translations[selectedLanguage]}
          />
        );
      case 'LOAN_RESULT':
        return (
          <LoanEligibilityResultScreen
            result={loanResult}
            inputData={loanInputData}
            onCheckAgain={() => navigateTo('LoanEligibility')}
            onBack={() => navigateTo('Landing')}
            t={translations[selectedLanguage]}
          />
        );
      case 'GovtSchemes':
        return (
          <GovtSchemesScreen
            onBack={() => navigateTo('Landing')}
            t={translations[selectedLanguage]}
          />
        );
      case 'UPI_SIMULATION':
      case 'UPISimulationintro': // Assuming this is the screen for UPI simulation
        return (
          <UPISimulationScreen
            onBack={() => navigateTo('Landing')}
            t={translations[selectedLanguage]}
            route={{ params: currentParams }}
          />
        );
      default:
        return null;
    }
  };

  // For PersonalDetails, we want full screen immersive mode (no SafeArea padding)
  if (currentScreen === 'PersonalDetails') {
    return (
      <React.Fragment>
        {renderScreen()}
      </React.Fragment>
    );
  }

  return (
    <SafeAreaView style={backgroundStyle}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={backgroundStyle.backgroundColor} />
      {renderScreen()}
    </SafeAreaView>
  );
}

export default App;
