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
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { bookAppointment, addMedicalRecord } from '../services/firestore';
import { Veterinarian, AnimalType } from '../types';

export const VeterinaryScreen: React.FC = () => {
  const { user } = useAuth();
  const { veterinarians, appointments, medicalRecords, refreshData } = useData();

  const [activeTab, setActiveTab] = useState<'vets' | 'appointments' | 'records'>('vets');
  const [searchQuery, setSearchQuery] = useState('');

  // Booking Modal State
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [bookingModal, setBookingModal] = useState(false);
  const [petName, setPetName] = useState('');
  const [animalType, setAnimalType] = useState<AnimalType>('Dog');
  const [preferredDate, setPreferredDate] = useState('2026-11-28');
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // New Medical Record Modal (Authorized Vet Only)
  const [recordModal, setRecordModal] = useState(false);
  const [recPetName, setRecPetName] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  const [vaccineInput, setVaccineInput] = useState('');
  const [savingRecord, setSavingRecord] = useState(false);

  const isVetUser = user?.role === 'veterinarian' || user?.role === 'admin';

  const filteredVets = veterinarians.filter((v) => {
    return (
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.clinicName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.specialization.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleOpenBooking = (vet: Veterinarian) => {
    setSelectedVet(vet);
    setBookingModal(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedVet) return;
    if (!petName.trim() || !reason.trim()) {
      Alert.alert('Required Info', 'Please enter your pet name and consultation reason.');
      return;
    }

    setBookingLoading(true);
    try {
      await bookAppointment({
        userId: user?.uid || 'user_demo',
        userName: user?.displayName || 'Pet Parent',
        userPhone: user?.phone || '+1 555-0199',
        vetId: selectedVet.id,
        vetName: selectedVet.name,
        clinicName: selectedVet.clinicName,
        petName: petName.trim(),
        animalType,
        preferredDate,
        preferredTime,
        reason: reason.trim(),
      });

      Alert.alert(
        'Appointment Requested! 🩺',
        `Your appointment request with ${selectedVet.name} has been placed. You will receive confirmation shortly.`
      );
      setBookingModal(false);
      setPetName('');
      setReason('');
      refreshData();
      setActiveTab('appointments');
    } catch (e: any) {
      Alert.alert('Booking Error', e.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCreateMedicalRecord = async () => {
    if (!recPetName.trim() || !diagnosis.trim() || !treatment.trim()) {
      Alert.alert('Incomplete Entry', 'Please fill in pet name, diagnosis, and treatment.');
      return;
    }

    setSavingRecord(true);
    try {
      await addMedicalRecord({
        animalName: recPetName.trim(),
        ownerId: user?.uid,
        ownerName: 'Registered Patient',
        vetId: user?.uid || 'vet_user',
        vetName: user?.displayName || 'Dr. Specialist',
        diagnosis: diagnosis.trim(),
        treatment: treatment.trim(),
        vaccinations: vaccineInput.trim() ? vaccineInput.split(',').map((v) => v.trim()) : [],
        date: new Date().toISOString().split('T')[0],
      });

      Alert.alert('Record Saved', 'Animal medical chart successfully added to database.');
      setRecordModal(false);
      setRecPetName('');
      setDiagnosis('');
      setTreatment('');
      setVaccineInput('');
      refreshData();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSavingRecord(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.navBar}>
        <TouchableOpacity
          style={[styles.navTab, activeTab === 'vets' && styles.navTabActive]}
          onPress={() => setActiveTab('vets')}
        >
          <Text style={[styles.navTabText, activeTab === 'vets' && styles.navTabTextActive]}>
            Find Vets ({veterinarians.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navTab, activeTab === 'appointments' && styles.navTabActive]}
          onPress={() => setActiveTab('appointments')}
        >
          <Text style={[styles.navTabText, activeTab === 'appointments' && styles.navTabTextActive]}>
            Appointments ({appointments.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navTab, activeTab === 'records' && styles.navTabActive]}
          onPress={() => setActiveTab('records')}
        >
          <Text style={[styles.navTabText, activeTab === 'records' && styles.navTabTextActive]}>
            Medical Records ({medicalRecords.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'vets' && (
          <>
            <Input
              placeholder="Search doctors by name or specialization..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              leftIcon={<MaterialCommunityIcons name="magnify" size={20} color={COLORS.textMuted} />}
            />

            {filteredVets.map((vet) => (
              <Card key={vet.id} style={styles.vetCard}>
                <View style={styles.vetHeader}>
                  <Image source={{ uri: vet.avatarUrl }} style={styles.vetAvatar} />
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.vetName}>{vet.name}</Text>
                    <Text style={styles.vetSpec}>{vet.specialization}</Text>
                    <View style={styles.ratingRow}>
                      <MaterialCommunityIcons name="star" size={16} color="#F59E0B" />
                      <Text style={styles.ratingText}>{vet.rating} • {vet.experienceYears} yrs exp</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.clinicInfo}>
                  <View style={styles.infoLine}>
                    <MaterialCommunityIcons name="hospital-building" size={16} color={COLORS.primary} />
                    <Text style={styles.infoText}>{vet.clinicName}</Text>
                  </View>
                  <View style={styles.infoLine}>
                    <MaterialCommunityIcons name="map-marker-outline" size={16} color={COLORS.textMuted} />
                    <Text style={styles.infoText}>{vet.address}</Text>
                  </View>
                  <View style={styles.infoLine}>
                    <MaterialCommunityIcons name="phone-outline" size={16} color={COLORS.textMuted} />
                    <Text style={styles.infoText}>{vet.phone}</Text>
                  </View>
                </View>

                <Button
                  title="Book Veterinary Visit"
                  onPress={() => handleOpenBooking(vet)}
                  variant="primary"
                  style={{ marginTop: 12, height: 44 }}
                />
              </Card>
            ))}
          </>
        )}

        {activeTab === 'appointments' && (
          <>
            <Text style={styles.subheading}>Scheduled Veterinary Consultations</Text>
            {appointments.length === 0 ? (
              <Card style={styles.emptyCard}>
                <MaterialCommunityIcons name="calendar-blank" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No appointments booked</Text>
              </Card>
            ) : (
              appointments.map((appt) => (
                <Card key={appt.id} style={styles.apptCard}>
                  <View style={styles.apptHeader}>
                    <View>
                      <Text style={styles.apptPetName}>{appt.petName} ({appt.animalType})</Text>
                      <Text style={styles.apptVetName}>{appt.vetName}</Text>
                    </View>
                    <StatusBadge status={appt.status} />
                  </View>

                  <View style={styles.apptMeta}>
                    <View style={styles.metaItem}>
                      <MaterialCommunityIcons name="calendar" size={16} color={COLORS.primary} />
                      <Text style={styles.metaLabel}>{appt.preferredDate} at {appt.preferredTime}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <MaterialCommunityIcons name="hospital" size={16} color={COLORS.textMuted} />
                      <Text style={styles.metaLabel}>{appt.clinicName}</Text>
                    </View>
                  </View>

                  <Text style={styles.apptReason}>
                    <Text style={{ fontWeight: '700' }}>Reason: </Text>{appt.reason}
                  </Text>
                </Card>
              ))
            )}
          </>
        )}

        {activeTab === 'records' && (
          <>
            <View style={styles.recordHeaderRow}>
              <Text style={styles.subheading}>Patient Medical History</Text>
              {isVetUser && (
                <TouchableOpacity
                  style={styles.addRecordBtn}
                  onPress={() => setRecordModal(true)}
                >
                  <MaterialCommunityIcons name="plus" size={18} color={COLORS.white} />
                  <Text style={styles.addRecordText}>Add Chart</Text>
                </TouchableOpacity>
              )}
            </View>

            {medicalRecords.map((rec) => (
              <Card key={rec.id} style={styles.recordCard}>
                <View style={styles.recordTop}>
                  <Text style={styles.recAnimalName}>🐾 {rec.animalName}</Text>
                  <Text style={styles.recDate}>{rec.date}</Text>
                </View>
                <Text style={styles.recVet}>Attending: {rec.vetName}</Text>

                <View style={styles.diagBox}>
                  <Text style={styles.diagTitle}>Diagnosis:</Text>
                  <Text style={styles.diagContent}>{rec.diagnosis}</Text>
                </View>

                <View style={styles.treatBox}>
                  <Text style={styles.treatTitle}>Treatment & Care Plan:</Text>
                  <Text style={styles.treatContent}>{rec.treatment}</Text>
                </View>

                {rec.vaccinations && rec.vaccinations.length > 0 && (
                  <View style={styles.vaccineContainer}>
                    <Text style={styles.vaccineHeader}>Vaccinations Administered:</Text>
                    <View style={styles.vaccineTags}>
                      {rec.vaccinations.map((v, i) => (
                        <View key={i} style={styles.vaccineTag}>
                          <Text style={styles.vaccineTagText}>{v}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </Card>
            ))}
          </>
        )}
      </ScrollView>

      {/* Appointment Booking Modal */}
      <Modal visible={bookingModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book Vet Appointment</Text>
              <TouchableOpacity onPress={() => setBookingModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            {selectedVet && (
              <Text style={styles.bookingWithText}>
                Consultation with <Text style={{ fontWeight: '700' }}>{selectedVet.name}</Text>
              </Text>
            )}

            <ScrollView showsVerticalScrollIndicator={false}>
              <Input
                label="Pet Name"
                placeholder="e.g. Max"
                value={petName}
                onChangeText={setPetName}
              />

              <Text style={styles.label}>Animal Category</Text>
              <View style={styles.typeRow}>
                {(['Dog', 'Cat', 'Other'] as AnimalType[]).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.typeChip, animalType === t && styles.typeChipActive]}
                    onPress={() => setAnimalType(t)}
                  >
                    <Text style={[styles.typeChipText, animalType === t && styles.typeChipTextActive]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Preferred Date (YYYY-MM-DD)"
                value={preferredDate}
                onChangeText={setPreferredDate}
              />
              <Input
                label="Preferred Time Slot"
                value={preferredTime}
                onChangeText={setPreferredTime}
              />

              <Input
                label="Symptoms / Reason for Visit"
                placeholder="Describe animal symptoms, routine checkup, vaccination needs..."
                multiline
                numberOfLines={3}
                value={reason}
                onChangeText={setReason}
              />
            </ScrollView>

            <Button
              title="Confirm Appointment Request"
              onPress={handleConfirmBooking}
              loading={bookingLoading}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>

      {/* Vet Doctor Chart Entry Modal */}
      <Modal visible={recordModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Medical Chart Entry</Text>
              <TouchableOpacity onPress={() => setRecordModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Input
                label="Patient / Animal Name"
                placeholder="e.g. Rusty"
                value={recPetName}
                onChangeText={setRecPetName}
              />
              <Input
                label="Clinical Diagnosis"
                placeholder="e.g. Mild hip dysplasia, tick fever, fracture..."
                multiline
                value={diagnosis}
                onChangeText={setDiagnosis}
              />
              <Input
                label="Prescription & Treatment Protocol"
                placeholder="Medications, dosage, surgery notes, dressings..."
                multiline
                value={treatment}
                onChangeText={setTreatment}
              />
              <Input
                label="Vaccines (Comma separated)"
                placeholder="e.g. Rabies, DHPP, Bordetella"
                value={vaccineInput}
                onChangeText={setVaccineInput}
              />
            </ScrollView>

            <Button
              title="Save Medical Record"
              onPress={handleCreateMedicalRecord}
              loading={savingRecord}
              style={{ marginTop: 12 }}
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
  navBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  navTabActive: {
    backgroundColor: COLORS.primaryLight,
  },
  navTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  navTabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  vetCard: {
    marginBottom: 14,
  },
  vetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vetAvatar: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
  },
  vetName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  vetSpec: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 4,
    fontWeight: '600',
  },
  clinicInfo: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 8,
    flex: 1,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  apptCard: {
    marginBottom: 12,
  },
  apptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  apptPetName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  apptVetName: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  apptMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  apptReason: {
    fontSize: 13,
    color: COLORS.textDark,
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  recordHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addRecordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addRecordText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  recordCard: {
    marginBottom: 14,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recAnimalName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  recDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  recVet: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 8,
  },
  diagBox: {
    backgroundColor: '#FEF3C7',
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  diagTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  diagContent: {
    fontSize: 13,
    color: '#78350F',
    marginTop: 2,
  },
  treatBox: {
    backgroundColor: '#F0FDF4',
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  treatTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  treatContent: {
    fontSize: 13,
    color: '#14532D',
    marginTop: 2,
  },
  vaccineContainer: {
    marginTop: 6,
  },
  vaccineHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  vaccineTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  vaccineTag: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  vaccineTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#3730A3',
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  bookingWithText: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  typeChip: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  typeChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  typeChipText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  typeChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 8,
  },
});
