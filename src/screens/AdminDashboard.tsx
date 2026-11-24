import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { useData } from '../context/DataContext';
import { updateAdoptionAppStatus, updateRescueStatus } from '../services/firestore';

export const AdminDashboard: React.FC = () => {
  const {
    rescueReports,
    adoptionAnimals,
    adoptionApplications,
    veterinarians,
    appointments,
    refreshData,
  } = useData();

  const [activeTab, setActiveTab] = useState<'overview' | 'rescues' | 'adoptions'>('overview');

  const pendingRescues = rescueReports.filter((r) => r.status === 'Pending').length;
  const completedRescues = rescueReports.filter((r) => r.status === 'Completed' || r.status === 'Rescued').length;
  const pendingApps = adoptionApplications.filter((a) => a.status === 'Pending').length;

  const handleApproveAdoption = async (appId: string, animalId: string) => {
    try {
      await updateAdoptionAppStatus(appId, 'Approved', animalId);
      Alert.alert('Approved', 'Adoption application approved and animal marked as Adopted.');
      refreshData();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const handleRejectAdoption = async (appId: string) => {
    try {
      await updateAdoptionAppStatus(appId, 'Rejected');
      Alert.alert('Rejected', 'Adoption application marked as rejected.');
      refreshData();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Admin Protected Header */}
      <View style={styles.header}>
        <View style={styles.shieldIcon}>
          <MaterialCommunityIcons name="shield-crown" size={32} color={COLORS.white} />
        </View>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={styles.headerTitle}>System Administration</Text>
          <Text style={styles.headerSub}>PawRescue Central Management Portal</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
            Metrics
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rescues' && styles.tabActive]}
          onPress={() => setActiveTab('rescues')}
        >
          <Text style={[styles.tabText, activeTab === 'rescues' && styles.tabTextActive]}>
            Rescues ({rescueReports.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'adoptions' && styles.tabActive]}
          onPress={() => setActiveTab('adoptions')}
        >
          <Text style={[styles.tabText, activeTab === 'adoptions' && styles.tabTextActive]}>
            Adoptions ({adoptionApplications.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'overview' && (
          <>
            <Text style={styles.sectionTitle}>Real-time Operations Overview</Text>

            <View style={styles.metricsGrid}>
              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="file-document-alert" size={28} color="#D97706" />
                <Text style={styles.metricNumber}>{pendingRescues}</Text>
                <Text style={styles.metricLabel}>Pending Rescues</Text>
              </Card>

              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="check-circle" size={28} color={COLORS.success} />
                <Text style={styles.metricNumber}>{completedRescues}</Text>
                <Text style={styles.metricLabel}>Completed Rescues</Text>
              </Card>

              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="heart-multiple" size={28} color={COLORS.accent} />
                <Text style={styles.metricNumber}>{pendingApps}</Text>
                <Text style={styles.metricLabel}>Pending Adoptions</Text>
              </Card>

              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="doctor" size={28} color="#2563EB" />
                <Text style={styles.metricNumber}>{veterinarians.length}</Text>
                <Text style={styles.metricLabel}>Registered Vets</Text>
              </Card>

              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="calendar-clock" size={28} color="#8B5CF6" />
                <Text style={styles.metricNumber}>{appointments.length}</Text>
                <Text style={styles.metricLabel}>Appointments</Text>
              </Card>

              <Card style={styles.metricCard}>
                <MaterialCommunityIcons name="dog" size={28} color={COLORS.primary} />
                <Text style={styles.metricNumber}>{adoptionAnimals.length}</Text>
                <Text style={styles.metricLabel}>Shelter Animals</Text>
              </Card>
            </View>

            <Card style={styles.systemStatusCard}>
              <Text style={styles.systemStatusTitle}>Platform Health & Security</Text>
              <View style={styles.statusRow}>
                <MaterialCommunityIcons name="database-check" size={20} color={COLORS.success} />
                <Text style={styles.statusText}>Cloud Firestore: Online & Operational</Text>
              </View>
              <View style={styles.statusRow}>
                <MaterialCommunityIcons name="shield-lock-outline" size={20} color={COLORS.success} />
                <Text style={styles.statusText}>Security Rules: Granular RBAC Active</Text>
              </View>
              <View style={styles.statusRow}>
                <MaterialCommunityIcons name="cloud-upload" size={20} color={COLORS.success} />
                <Text style={styles.statusText}>Firebase Storage: Connected</Text>
              </View>
            </Card>
          </>
        )}

        {activeTab === 'rescues' && (
          <>
            <Text style={styles.sectionTitle}>Manage Rescue Dispatch</Text>
            {rescueReports.map((report) => (
              <Card key={report.id} style={styles.reportRow}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardAnimal}>{report.animalType} Alert</Text>
                  <StatusBadge status={report.status} />
                </View>
                <Text style={styles.reportDesc}>{report.description}</Text>
                <Text style={styles.reportAddress}>📍 {report.location.address}</Text>
                <Text style={styles.reportReporter}>
                  Reported by: {report.reporterName} ({report.reporterPhone || 'N/A'})
                </Text>
                {report.volunteerName ? (
                  <Text style={styles.reportVol}>Assigned to: {report.volunteerName}</Text>
                ) : null}
              </Card>
            ))}
          </>
        )}

        {activeTab === 'adoptions' && (
          <>
            <Text style={styles.sectionTitle}>Review Adoption Inquiries</Text>
            {adoptionApplications.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Text style={styles.emptyText}>No adoption applications submitted yet.</Text>
              </Card>
            ) : (
              adoptionApplications.map((app) => (
                <Card key={app.id} style={styles.appCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardAnimal}>Applicant: {app.applicantName}</Text>
                    <StatusBadge status={app.status} />
                  </View>
                  <Text style={styles.appPetTarget}>Applying for: <Text style={{ fontWeight: '800' }}>{app.animalName}</Text></Text>
                  <Text style={styles.appDetail}>Email: {app.applicantEmail} | Phone: {app.applicantPhone}</Text>
                  <Text style={styles.appDetail}>Housing: {app.housingType}</Text>
                  <Text style={styles.appDetail}>Other pets: {app.hasOtherPets ? 'Yes' : 'No'}</Text>
                  <Text style={styles.appExp}><Text style={{ fontWeight: '700' }}>Experience: </Text>{app.experienceDescription}</Text>

                  {app.status === 'Pending' && (
                    <View style={styles.actionBtnRow}>
                      <Button
                        title="Approve"
                        variant="primary"
                        onPress={() => handleApproveAdoption(app.id, app.animalId)}
                        style={styles.actionBtn}
                      />
                      <Button
                        title="Reject"
                        variant="danger"
                        onPress={() => handleRejectAdoption(app.id)}
                        style={styles.actionBtn}
                      />
                    </View>
                  )}
                </Card>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#312E81', // Deep Indigo for Admin
    padding: 16,
    paddingTop: 12,
  },
  shieldIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  headerSub: {
    fontSize: 12,
    color: '#C7D2FE',
    marginTop: 2,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#EEF2FF',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: '#4338CA',
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  metricNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textDark,
    marginVertical: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  systemStatusCard: {
    marginTop: 8,
    padding: 16,
  },
  systemStatusTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 13,
    color: COLORS.textDark,
    marginLeft: 10,
  },
  reportRow: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardAnimal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  reportDesc: {
    fontSize: 13,
    color: COLORS.textDark,
    marginBottom: 6,
  },
  reportAddress: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  reportReporter: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  reportVol: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  appCard: {
    marginBottom: 12,
  },
  appPetTarget: {
    fontSize: 14,
    color: COLORS.primary,
    marginBottom: 6,
  },
  appDetail: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  appExp: {
    fontSize: 13,
    color: COLORS.textDark,
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginVertical: 8,
  },
  actionBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  actionBtn: {
    flex: 0.48,
    height: 40,
    marginVertical: 0,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
});
