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
import { submitAdoptionApplication } from '../services/firestore';
import { AdoptionAnimal, AnimalType } from '../types';

export const AdoptionScreen: React.FC = () => {
  const { user } = useAuth();
  const { adoptionAnimals, refreshData } = useData();

  const [filterType, setFilterType] = useState<AnimalType | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState<AdoptionAnimal | null>(null);

  // Adoption Application Form State
  const [modalVisible, setModalVisible] = useState(false);
  const [housingType, setHousingType] = useState('House with yard');
  const [hasOtherPets, setHasOtherPets] = useState(false);
  const [experience, setExperience] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submitting, setSubmitting] = useState(false);

  const filteredAnimals = adoptionAnimals.filter((animal) => {
    const matchesType = filterType === 'All' || animal.type === filterType;
    const matchesSearch =
      animal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (animal.breed && animal.breed.toLowerCase().includes(searchQuery.toLowerCase())) ||
      animal.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleApplyPress = (animal: AdoptionAnimal) => {
    setSelectedAnimal(animal);
    setModalVisible(true);
  };

  const handleSendApplication = async () => {
    if (!selectedAnimal) return;
    if (!experience.trim()) {
      Alert.alert('Required Information', 'Please share brief pet care experience.');
      return;
    }

    setSubmitting(true);
    try {
      await submitAdoptionApplication({
        animalId: selectedAnimal.id,
        animalName: selectedAnimal.name,
        animalPhoto: selectedAnimal.photos[0],
        applicantId: user?.uid || 'guest_user',
        applicantName: user?.displayName || 'Prospective Adopter',
        applicantEmail: user?.email || 'adopter@pawrescue.org',
        applicantPhone: phone.trim() || '+1 555-0199',
        housingType,
        hasOtherPets,
        experienceDescription: experience.trim(),
      });

      Alert.alert(
        'Application Submitted! 🎉',
        `Your adoption application for ${selectedAnimal.name} has been sent to our rescue review team. You will be contacted shortly!`
      );
      setModalVisible(false);
      setExperience('');
      refreshData();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Search & Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Adopt a Forever Friend</Text>
          <Text style={styles.subtitle}>
            Give a rescued soul a loving home. All animals are vaccinated and vet-checked.
          </Text>
        </View>

        <Input
          placeholder="Search by name, breed, keywords..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<MaterialCommunityIcons name="magnify" size={20} color={COLORS.textMuted} />}
        />

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {(['All', 'Dog', 'Cat', 'Other'] as (AnimalType | 'All')[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterChip, filterType === tab && styles.filterChipActive]}
              onPress={() => setFilterType(tab)}
            >
              <Text style={[styles.filterText, filterType === tab && styles.filterTextActive]}>
                {tab === 'All' ? '🐾 All Pets' : tab === 'Dog' ? '🐶 Dogs' : tab === 'Cat' ? '🐱 Cats' : '🐰 Others'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Animal Cards Grid */}
        {filteredAnimals.length === 0 ? (
          <Card style={styles.emptyCard}>
            <MaterialCommunityIcons name="paw-off" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No pets found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search filters</Text>
          </Card>
        ) : (
          filteredAnimals.map((animal) => (
            <Card key={animal.id} style={styles.card}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: animal.photos[0] }} style={styles.animalImage} />
                <View style={styles.badgeOverlay}>
                  <StatusBadge status={animal.status} />
                </View>
              </View>

              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.animalName}>{animal.name}</Text>
                  <Text style={styles.animalAge}>{animal.age} • {animal.gender}</Text>
                </View>

                {animal.breed ? <Text style={styles.breedText}>{animal.breed}</Text> : null}

                <Text style={styles.description} numberOfLines={2}>
                  {animal.description}
                </Text>

                <View style={styles.healthRow}>
                  <MaterialCommunityIcons name="medical-bag" size={16} color={COLORS.primary} />
                  <Text style={styles.healthText} numberOfLines={1}>
                    {animal.healthInfo}
                  </Text>
                </View>

                <View style={styles.buttonRow}>
                  <Button
                    title="Adopt Me"
                    variant="primary"
                    disabled={animal.status !== 'Available'}
                    onPress={() => handleApplyPress(animal)}
                    style={styles.applyBtn}
                  />
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Adoption Application Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adoption Application</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            {selectedAnimal && (
              <View style={styles.petSummaryRow}>
                <Image source={{ uri: selectedAnimal.photos[0] }} style={styles.petThumb} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.petSummaryName}>{selectedAnimal.name}</Text>
                  <Text style={styles.petSummaryDetails}>
                    {selectedAnimal.breed || selectedAnimal.type} • {selectedAnimal.age}
                  </Text>
                </View>
              </View>
            )}

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <Input
                label="Your Contact Phone"
                placeholder="+1 555-0199"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />

              <Text style={styles.inputLabel}>Housing Environment</Text>
              <View style={styles.housingOptions}>
                {['House with yard', 'Apartment', 'Farm / Rural'].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.housingChip, housingType === opt && styles.housingChipActive]}
                    onPress={() => setHousingType(opt)}
                  >
                    <Text style={[styles.housingChipText, housingType === opt && styles.housingChipTextActive]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setHasOtherPets(!hasOtherPets)}
              >
                <MaterialCommunityIcons
                  name={hasOtherPets ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  size={24}
                  color={hasOtherPets ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={styles.checkboxLabel}>I currently have other pets at home</Text>
              </TouchableOpacity>

              <Input
                label="Experience with Animals"
                placeholder="Briefly describe your lifestyle, experience with pets, work schedule..."
                multiline
                numberOfLines={3}
                value={experience}
                onChangeText={setExperience}
              />
            </ScrollView>

            <Button
              title="Submit Adoption Application"
              onPress={handleSendApplication}
              loading={submitting}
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    marginRight: 8,
    borderWidth: 1.2,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageContainer: {
    position: 'relative',
    height: 190,
    width: '100%',
  },
  animalImage: {
    width: '100%',
    height: '100%',
  },
  badgeOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  cardBody: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  animalName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  animalAge: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  breedText: {
    fontSize: 14,
    color: COLORS.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 6,
    lineHeight: 18,
  },
  healthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  healthText: {
    fontSize: 12,
    color: '#166534',
    marginLeft: 6,
    flex: 1,
  },
  buttonRow: {
    marginTop: 14,
  },
  applyBtn: {
    marginVertical: 0,
    height: 44,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 30,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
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
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  petSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
  },
  petThumb: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  petSummaryName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  petSummaryDetails: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  housingOptions: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  housingChip: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  housingChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  housingChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  housingChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  checkboxLabel: {
    fontSize: 13,
    color: COLORS.textDark,
    marginLeft: 8,
  },
});
