import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { DataProvider } from './src/context/DataContext';
import { COLORS } from './src/constants/theme';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RescueScreen } from './src/screens/RescueScreen';
import { AdoptionScreen } from './src/screens/AdoptionScreen';
import { VeterinaryScreen } from './src/screens/VeterinaryScreen';
import { VolunteerDashboard } from './src/screens/VolunteerDashboard';
import { AdminDashboard } from './src/screens/AdminDashboard';
import { ProfileScreen } from './src/screens/ProfileScreen';

const MainNavigator: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('Home');

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.phoneContainer, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ marginTop: 12, color: COLORS.textMuted, fontSize: 13, fontWeight: '600' }}>
            Connecting to PawRescue Services...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // If not logged in, enforce genuine authentication screen
  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.phoneContainer}>
          <AuthScreen />
        </View>
      </SafeAreaView>
    );
  }

  // Dynamic role-based navigation
  const getTabsForRole = () => {
    switch (user?.role) {
      case 'volunteer':
        return [
          { name: 'VolunteerDashboard', label: 'Dashboard', icon: 'view-dashboard' },
          { name: 'Rescue', label: 'Rescue Alerts', icon: 'ambulance' },
          { name: 'Adoption', label: 'Adoptions', icon: 'heart-outline' },
          { name: 'Profile', label: 'Profile', icon: 'account-circle-outline' },
        ];
      case 'veterinarian':
        return [
          { name: 'Veterinary', label: 'Clinic Hub', icon: 'doctor' },
          { name: 'Rescue', label: 'Rescues', icon: 'ambulance' },
          { name: 'Adoption', label: 'Adoption', icon: 'heart-outline' },
          { name: 'Profile', label: 'Profile', icon: 'account-circle-outline' },
        ];
      case 'admin':
        return [
          { name: 'AdminDashboard', label: 'Admin', icon: 'shield-crown' },
          { name: 'Rescue', label: 'Rescues', icon: 'ambulance' },
          { name: 'Adoption', label: 'Adoption', icon: 'heart-outline' },
          { name: 'Veterinary', label: 'Vets', icon: 'doctor' },
          { name: 'Profile', label: 'Profile', icon: 'account-circle-outline' },
        ];
      case 'general':
      default:
        return [
          { name: 'Home', label: 'Home', icon: 'home-variant' },
          { name: 'Rescue', label: 'Rescue', icon: 'ambulance' },
          { name: 'Adoption', label: 'Adopt', icon: 'heart-outline' },
          { name: 'Veterinary', label: 'Vet Care', icon: 'doctor' },
          { name: 'Profile', label: 'Profile', icon: 'account-circle-outline' },
        ];
    }
  };

  const tabs = getTabsForRole();

  const renderActiveScreen = () => {
    switch (currentTab) {
      case 'Home':
        return <HomeScreen onNavigate={setCurrentTab} />;
      case 'Rescue':
        return <RescueScreen />;
      case 'Adoption':
        return <AdoptionScreen />;
      case 'Veterinary':
        return <VeterinaryScreen />;
      case 'VolunteerDashboard':
        return <VolunteerDashboard />;
      case 'AdminDashboard':
        return <AdminDashboard />;
      case 'Profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen onNavigate={setCurrentTab} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.phoneContainer}>
        {/* Top Application Bar */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <MaterialCommunityIcons name="paw" size={20} color={COLORS.white} />
            </View>
            <Text style={styles.appName}>PawRescue</Text>
          </View>

          <View style={styles.rightActions}>
            <TouchableOpacity
              style={styles.roleTag}
              onPress={() => setCurrentTab('Profile')}
            >
              <Text style={styles.roleTagText}>{user.role.toUpperCase()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Screen Body */}
        <View style={styles.screenContainer}>{renderActiveScreen()}</View>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          {tabs.map((tab) => {
            const isActive = currentTab === tab.name;
            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.navItem}
                onPress={() => setCurrentTab(tab.name)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={tab.icon as any}
                  size={24}
                  color={isActive ? COLORS.primary : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.navLabel,
                    { color: isActive ? COLORS.primary : COLORS.textMuted },
                    isActive && { fontWeight: '700' },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <MainNavigator />
      </DataProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  phoneContainer: {
    width: '100%',
    maxWidth: 480,
    height: '100%',
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    overflow: 'hidden',
  },
  topBar: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.secondary,
  },
  bottomNav: {
    height: 64,
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === 'ios' ? 12 : 6,
    paddingTop: 6,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 11,
    marginTop: 2,
  },
});
