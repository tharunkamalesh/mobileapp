import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { createRescueReport, updateRescueStatus } from '../services/firestore';
import { AnimalType, RescueReport } from '../types';

export const RescueScreen: React.FC = () => {
  const { user } = useAuth();
  const { rescueReports, refreshData } = useData();

  const [activeTab, setActiveTab] = useState<'report' | 'my_reports'>('report');
  const [animalType, setAnimalType] = useState<AnimalType>('Dog');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);

  // Request & capture current device GPS coordinates
  const handleGetLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Denied',
          'GPS access was denied. You can enter the street address or nearest landmark manually below.'
        );
        setLocating(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLatitude(loc.coords.latitude);
      setLongitude(loc.coords.longitude);

      // Reverse geocode to get a readable street address
      try {
        const [geocode] = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        if (geocode) {
          const formatted = `${geocode.name || ''} ${geocode.street || ''}, ${geocode.city || ''}`.trim();
          setAddress(formatted || `GPS: ${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`);
        }
      } catch (geoErr) {
        setAddress(`Lat: ${loc.coords.latitude.toFixed(4)}, Lng: ${loc.coords.longitude.toFixed(4)}`);
      }
    } catch (err: any) {
      Alert.alert('Error', 'Unable to fetch current location: ' + err.message);
    } finally {
      setLocating(false);
    }
  };

  // Image upload simulation & device library picker
  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPhotos([...photos, result.assets[0].uri]);
      }
    } catch (err) {
      // Fallback sample image if camera permissions or emulator lacks pictures
      setPhotos([
        ...photos,
        'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
      ]);
    }
  };

  const handleSubmitRescue = async () => {
    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please describe the animal condition and situation.');
      return;
    }
    if (!address.trim() && latitude === null) {
      Alert.alert('Validation Error', 'Please provide a location via GPS or manual address.');
      return;
    }

    setSubmitting(true);
    try {
      await createRescueReport({
        reporterId: user?.uid || 'guest_reporter',
        reporterName: user?.displayName || 'Anonymous Reporter',
        reporterPhone: user?.phone || '+1 555-0100',
        animalType,
        description: description.trim(),
        photos: photos.length > 0 ? photos : [
          'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'
        ],
        location: {
          latitude: latitude || 40.7128,
          longitude: longitude || -74.0060,
          address: address.trim() || 'Reported Location',
        },
        status: 'Pending',
      });

      setSuccessBanner(true);
      setDescription('');
      setAddress('');
      setPhotos([]);
      setLatitude(null);
      setLongitude(null);
      refreshData();
      setTimeout(() => {
        setSuccessBanner(false);
        setActiveTab('my_reports');
      }, 1500);
    } catch (e: any) {
      Alert.alert('Submission Error', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const userReports = rescueReports.filter(
    (r) => r.reporterId === user?.uid || r.reporterName === user?.displayName
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topSegment}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'report' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('report')}
        >
          <MaterialCommunityIcons
            name="alert-decagram"
            size={18}
            color={activeTab === 'report' ? COLORS.white : COLORS.textDark}
          />
          <Text style={[styles.segmentText, activeTab === 'report' && styles.segmentTextActive]}>
            Report Stray Animal
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'my_reports' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('my_reports')}
        >
          <MaterialCommunityIcons
            name="clipboard-text-clock"
            size={18}
            color={activeTab === 'my_reports' ? COLORS.white : COLORS.textDark}
          />
          <Text style={[styles.segmentText, activeTab === 'my_reports' && styles.segmentTextActive]}>
            Track Cases ({userReports.length})
          </Text>
        </TouchableOpacity>
      </View>

      {successBanner && (
        <View style={styles.successBanner}>
          <MaterialCommunityIcons name="check-circle" size={24} color={COLORS.success} />
          <Text style={styles.successText}>
            Rescue request submitted! Volunteers have been notified.
          </Text>
        </View>
      )}

      {activeTab === 'report' ? (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Report an Injured or Abandoned Animal</Text>
          <Text style={styles.formSubtitle}>
            Our volunteer network and nearby animal shelters respond to urgent alerts.
          </Text>

          {/* Animal Type Selection */}
          <Text style={styles.label}>Animal Category</Text>
          <View style={styles.typeRow}>
            {(['Dog', 'Cat', 'Other'] as AnimalType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.typeOption, animalType === type && styles.typeOptionSelected]}
                onPress={() => setAnimalType(type)}
              >
                <MaterialCommunityIcons
                  name={type === 'Dog' ? 'dog' : type === 'Cat' ? 'cat' : 'paw'}
                  size={24}
                  color={animalType === type ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={[styles.typeOptionText, animalType === type && styles.typeOptionTextSelected]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Description */}
          <Input
            label="Condition & Description"
            placeholder="Describe animal injuries, visible danger, color/breed, behavior..."
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
          />

          {/* Location Selection */}
          <Text style={styles.label}>Rescue Location</Text>
          <View style={styles.gpsRow}>
            <Button
              title={locating ? 'Acquiring GPS...' : 'Use Current GPS'}
              variant="outline"
              icon={
                locating ? (
                  <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 6 }} />
                ) : (
                  <MaterialCommunityIcons
                    name="crosshairs-gps"
                    size={20}
                    color={COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                )
              }
              onPress={handleGetLocation}
              disabled={locating}
              style={styles.gpsBtn}
            />
          </View>
          <Input
            placeholder="Or enter address, landmark, cross streets..."
            value={address}
            onChangeText={setAddress}
            leftIcon={<MaterialCommunityIcons name="map-marker-outline" size={20} color={COLORS.textMuted} />}
          />

          {/* Photos */}
          <Text style={styles.label}>Photographs</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoList}>
            {photos.map((p, idx) => (
              <View key={idx} style={styles.photoThumbWrapper}>
                <Image source={{ uri: p }} style={styles.photoThumb} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  onPress={() => setPhotos(photos.filter((_, i) => i !== idx))}
                >
                  <MaterialCommunityIcons name="close" size={14} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addPhotoBtn} onPress={handlePickImage}>
              <MaterialCommunityIcons name="camera-plus-outline" size={28} color={COLORS.primary} />
              <Text style={styles.addPhotoText}>Add Photo</Text>
            </TouchableOpacity>
          </ScrollView>

          <Button
            title="Submit Rescue Request"
            onPress={handleSubmitRescue}
            loading={submitting}
            variant="secondary"
            style={{ marginTop: 16 }}
          />
        </Card>
      ) : (
        <View style={styles.trackContainer}>
          <Text style={styles.sectionHeading}>Your Submitted Rescue Reports</Text>
          {userReports.length === 0 ? (
            <Card style={styles.emptyCard}>
              <MaterialCommunityIcons name="shield-check" size={48} color={COLORS.primary} />
              <Text style={styles.emptyTitle}>No active reports</Text>
              <Text style={styles.emptyDesc}>
                You haven't reported any stray or injured animals yet. Use the Report tab when assistance is needed.
              </Text>
            </Card>
          ) : (
            userReports.map((report) => (
              <Card key={report.id} style={styles.reportCard}>
                <View style={styles.reportHeader}>
                  <View style={styles.animalBadgeRow}>
                    <MaterialCommunityIcons
                      name={report.animalType === 'Dog' ? 'dog' : report.animalType === 'Cat' ? 'cat' : 'paw'}
                      size={20}
                      color={COLORS.primary}
                    />
                    <Text style={styles.reportAnimalType}>{report.animalType}</Text>
                  </View>
                  <StatusBadge status={report.status} />
                </View>

                {report.photos && report.photos.length > 0 && (
                  <Image source={{ uri: report.photos[0] }} style={styles.reportPhotoPreview} />
                )}

                <Text style={styles.reportDesc}>{report.description}</Text>

                <View style={styles.metaRow}>
                  <MaterialCommunityIcons name="map-marker" size={16} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{report.location.address}</Text>
                </View>

                {report.volunteerName ? (
                  <View style={styles.volunteerAssignedBox}>
                    <MaterialCommunityIcons name="account-heart" size={18} color={COLORS.primary} />
                    <Text style={styles.volunteerAssignedText}>
                      Assigned Volunteer: <Text style={{ fontWeight: '700' }}>{report.volunteerName}</Text>
                    </Text>
                  </View>
                ) : null}

                {report.rescueNotes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesLabel}>Volunteer Update:</Text>
                    <Text style={styles.notesContent}>{report.rescueNotes}</Text>
                  </View>
                ) : null}
              </Card>
            ))
          )}
        </View>
      )}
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
  topSegment: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.primary,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
    marginLeft: 6,
  },
  segmentTextActive: {
    color: COLORS.white,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successText: {
    color: '#065F46',
    fontWeight: '600',
    marginLeft: 10,
    flex: 1,
    fontSize: 13,
  },
  formCard: {
    padding: 18,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  typeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginHorizontal: 4,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  typeOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 4,
  },
  typeOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  gpsRow: {
    marginBottom: 8,
  },
  gpsBtn: {
    height: 44,
  },
  photoList: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  photoThumbWrapper: {
    position: 'relative',
    marginRight: 10,
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  removePhoto: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 4,
  },
  trackContainer: {
    width: '100%',
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 10,
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  reportCard: {
    marginBottom: 12,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  animalBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportAnimalType: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 6,
  },
  reportPhotoPreview: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 10,
  },
  reportDesc: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 6,
    flex: 1,
  },
  volunteerAssignedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  volunteerAssignedText: {
    fontSize: 12,
    color: '#166534',
    marginLeft: 6,
  },
  notesBox: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  notesContent: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
