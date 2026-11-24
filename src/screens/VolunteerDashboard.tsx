import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { updateRescueStatus } from '../services/firestore';
import { RescueReport, RescueStatus } from '../types';

export const VolunteerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { rescueReports, refreshData } = useData();

  const [activeTab, setActiveTab] = useState<'available' | 'my_cases'>('available');
  const [selectedReport, setSelectedReport] = useState<RescueReport | null>(null);
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<RescueStatus>('Rescue In Progress');
  const [rescueNotes, setRescueNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const availableRequests = rescueReports.filter((r) => r.status === 'Pending');
  const myAssignedRescues = rescueReports.filter(
    (r) => r.volunteerId === user?.uid || r.volunteerName === user?.displayName
  );

  const completedCount = myAssignedRescues.filter((r) => r.status === 'Completed' || r.status === 'Rescued').length;

  const handleAcceptRequest = async (report: RescueReport) => {
    try {
      await updateRescueStatus(report.id, 'Accepted', {
        volunteerId: user?.uid || 'vol_sarah_1',
        volunteerName: user?.displayName || 'Sarah Jenkins',
        rescueNotes: 'Volunteer accepted case. En route with rescue equipment.',
      });
      Alert.alert('Case Accepted! 🚨', 'You are now assigned to this rescue. Proceed safely.');
      refreshData();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const handleOpenUpdateModal = (report: RescueReport) => {
    setSelectedReport(report);
    setNewStatus(report.status);
    setRescueNotes(report.rescueNotes || '');
    setStatusModal(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedReport) return;
    setUpdating(true);
    try {
      await updateRescueStatus(selectedReport.id, newStatus, {
        volunteerId: selectedReport.volunteerId || user?.uid || 'vol_user',
        volunteerName: selectedReport.volunteerName || user?.displayName || 'Active Volunteer',
        rescueNotes: rescueNotes.trim(),
      });
      Alert.alert('Status Updated', 'Case status successfully synchronized.');
      setStatusModal(false);
      refreshData();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Volunteer Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <MaterialCommunityIcons name="hand-heart" size={32} color={COLORS.white} />
        </View>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={styles.volName}>{user?.displayName || 'Volunteer Team'}</Text>
          <Text style={styles.volRole}>Active Field Volunteer</Text>
        </View>
      </View>

      {/* Statistics Banner */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{availableRequests.length}</Text>
          <Text style={styles.statLabel}>Pending Requests</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{myAssignedRescues.length}</Text>
          <Text style={styles.statLabel}>My Rescues</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: COLORS.success }]}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.navBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'available' && styles.tabBtnActive]}
          onPress={() => setActiveTab('available')}
        >
          <Text style={[styles.tabText, activeTab === 'available' && styles.tabTextActive]}>
            Available Alerts ({availableRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'my_cases' && styles.tabBtnActive]}
          onPress={() => setActiveTab('my_cases')}
        >
          <Text style={[styles.tabText, activeTab === 'my_cases' && styles.tabTextActive]}>
            My Active Cases ({myAssignedRescues.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'available' ? (
          availableRequests.length === 0 ? (
            <Card style={styles.emptyCard}>
              <MaterialCommunityIcons name="check-all" size={48} color={COLORS.primary} />
              <Text style={styles.emptyTitle}>No pending alerts</Text>
              <Text style={styles.emptyDesc}>All reported stray animals currently have assigned rescue teams.</Text>
            </Card>
          ) : (
            availableRequests.map((report) => (
              <Card key={report.id} style={styles.caseCard}>
                <View style={styles.caseHeader}>
                  <Text style={styles.animalType}>🐾 {report.animalType}</Text>
                  <StatusBadge status={report.status} />
                </View>

                {report.photos && report.photos.length > 0 && (
                  <Image source={{ uri: report.photos[0] }} style={styles.previewImg} />
                )}

                <Text style={styles.description}>{report.description}</Text>

                <View style={styles.metaRow}>
                  <MaterialCommunityIcons name="map-marker" size={16} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{report.location.address}</Text>
                </View>
                <View style={styles.metaRow}>
                  <MaterialCommunityIcons name="account" size={16} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>Reported by {report.reporterName} ({report.reporterPhone || 'N/A'})</Text>
                </View>

                <Button
                  title="Accept Rescue Mission"
                  variant="primary"
                  onPress={() => handleAcceptRequest(report)}
                  style={{ marginTop: 12, height: 44 }}
                />
              </Card>
            ))
          )
        ) : (
          myAssignedRescues.length === 0 ? (
            <Card style={styles.emptyCard}>
              <MaterialCommunityIcons name="clipboard-check-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No assigned missions</Text>
              <Text style={styles.emptyDesc}>Browse the Available tab to accept pending rescue alerts.</Text>
            </Card>
          ) : (
            myAssignedRescues.map((report) => (
              <Card key={report.id} style={styles.caseCard}>
                <View style={styles.caseHeader}>
                  <Text style={styles.animalType}>🐾 {report.animalType}</Text>
                  <StatusBadge status={report.status} />
                </View>

                {report.photos && report.photos.length > 0 && (
                  <Image source={{ uri: report.photos[0] }} style={styles.previewImg} />
                )}

                <Text style={styles.description}>{report.description}</Text>

                <View style={styles.metaRow}>
                  <MaterialCommunityIcons name="map-marker" size={16} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{report.location.address}</Text>
                </View>

                {report.rescueNotes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesTitle}>Current Notes:</Text>
                    <Text style={styles.notesText}>{report.rescueNotes}</Text>
                  </View>
                ) : null}

                <Button
                  title="Update Progress / Mark Complete"
                  variant="secondary"
                  onPress={() => handleOpenUpdateModal(report)}
                  style={{ marginTop: 12, height: 44 }}
                />
              </Card>
            ))
          )
        )}
      </ScrollView>

      {/* Update Progress Modal */}
      <Modal visible={statusModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Rescue Status</Text>
              <TouchableOpacity onPress={() => setStatusModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Select Current Stage</Text>
            <View style={styles.statusChipsContainer}>
              {(['Accepted', 'Rescue In Progress', 'Rescued', 'Completed'] as RescueStatus[]).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.statusChip, newStatus === s && styles.statusChipActive]}
                  onPress={() => setNewStatus(s)}
                >
                  <Text style={[styles.statusChipText, newStatus === s && styles.statusChipTextActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Rescue Notes & Field Report"
              placeholder="e.g. Captured safely, animal stabilized, transported to vet clinic..."
              multiline
              numberOfLines={4}
              value={rescueNotes}
              onChangeText={setRescueNotes}
            />

            <Button
              title="Save Progress"
              onPress={handleSaveStatus}
              loading={updating}
              style={{ marginTop: 10 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryDark,
    padding: 16,
    paddingTop: 12,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  volName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  volRole: {
    fontSize: 13,
    color: '#A7F3D0',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    margin: 12,
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 30,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  caseCard: {
    marginBottom: 14,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  animalType: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  previewImg: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 6,
    flex: 1,
  },
  notesBox: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  notesTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  notesText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  statusChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    marginRight: 6,
    marginBottom: 8,
  },
  statusChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  statusChipText: {
    fontSize: 12,
    color: COLORS.textDark,
  },
  statusChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
});
