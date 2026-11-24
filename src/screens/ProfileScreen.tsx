import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of PawRescue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account" size={44} color={COLORS.white} />
        </View>
        <Text style={styles.name}>{user?.displayName || 'Animal Advocate'}</Text>
        <Text style={styles.email}>{user?.email || 'N/A'}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.toUpperCase()} ACCOUNT</Text>
        </View>
      </View>

      {/* Account Info Card */}
      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>Profile & Credentials</Text>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="account-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Role:</Text>
          <Text style={styles.infoValue}>{user?.role?.toUpperCase()}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="phone-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Phone:</Text>
          <Text style={styles.infoValue}>{user?.phone || 'Not provided'}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="shield-check-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Status:</Text>
          <Text style={[styles.infoValue, { color: COLORS.success, fontWeight: '700' }]}>
            Verified Account
          </Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="calendar-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Member:</Text>
          <Text style={styles.infoValue}>
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
          </Text>
        </View>
      </Card>

      <Card style={styles.creditCard}>
        <View style={styles.creditHeader}>
          <MaterialCommunityIcons name="paw" size={20} color={COLORS.primary} />
          <Text style={styles.creditTitle}>PawRescue Real-time Network</Text>
        </View>
        <Text style={styles.creditDesc}>
          Directly synchronizing in real-time with Google Cloud Firestore and Firebase Storage.
        </Text>
      </Card>

      <Button
        title="Sign Out"
        variant="outline"
        onPress={handleLogout}
        style={{ marginTop: 14 }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 14,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 10,
  },
  email: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginTop: 8,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  infoCard: {
    marginVertical: 8,
    padding: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 8,
    width: 60,
  },
  infoValue: {
    fontSize: 13,
    color: COLORS.textDark,
    fontWeight: '600',
    flex: 1,
  },
  creditCard: {
    marginVertical: 8,
    padding: 16,
    backgroundColor: '#F0FDF4',
    borderColor: '#DCFCE7',
  },
  creditHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  creditTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginLeft: 6,
  },
  creditDesc: {
    fontSize: 12,
    color: '#166534',
    lineHeight: 18,
  },
});
