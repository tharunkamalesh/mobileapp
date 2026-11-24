import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

interface HomeScreenProps {
  onNavigate: (tab: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { rescueReports, adoptionAnimals, veterinarians } = useData();

  const recentRescues = rescueReports.slice(0, 3);
  const featuredAdoptions = adoptionAnimals.filter((a) => a.status === 'Available').slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Brand & Greeting Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.displayName || 'Animal Lover'} 🐾</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => onNavigate('Profile')}>
          <MaterialCommunityIcons name="account-circle" size={40} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Emergency Report Banner */}
      <Card style={styles.emergencyBanner}>
        <View style={styles.bannerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.emergencyTitle}>Spotted an Injured or Stray Animal?</Text>
            <Text style={styles.emergencySub}>
              Immediate dispatch to our nearest verified volunteer rescuers.
            </Text>
            <Button
              title="Report Stray Animal"
              variant="secondary"
              icon={<MaterialCommunityIcons name="alert-octagon" size={18} color={COLORS.white} style={{ marginRight: 6 }} />}
              onPress={() => onNavigate('Rescue')}
              style={styles.emergencyBtn}
            />
          </View>
          <View style={styles.pawBadge}>
            <MaterialCommunityIcons name="paw" size={48} color={COLORS.white} />
          </View>
        </View>
      </Card>

      {/* Quick Action Grid */}
      <Text style={styles.sectionHeading}>Core Services</Text>
      <View style={styles.actionGrid}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => onNavigate('Rescue')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2' }]}>
            <MaterialCommunityIcons name="ambulance" size={26} color="#DC2626" />
          </View>
          <Text style={styles.actionTitle}>Report Animal</Text>
          <Text style={styles.actionDesc}>Emergency Rescue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => onNavigate('Adoption')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
            <MaterialCommunityIcons name="heart-plus" size={26} color="#D97706" />
          </View>
          <Text style={styles.actionTitle}>Adopt a Pet</Text>
          <Text style={styles.actionDesc}>Find Companions</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => onNavigate('Veterinary')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#E0E7FF' }]}>
            <MaterialCommunityIcons name="doctor" size={26} color="#4338CA" />
          </View>
          <Text style={styles.actionTitle}>Veterinary</Text>
          <Text style={styles.actionDesc}>Doctors & Records</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => {
            if (user?.role === 'volunteer') onNavigate('VolunteerDashboard');
            else if (user?.role === 'admin') onNavigate('AdminDashboard');
            else onNavigate('Rescue');
          }}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#D1FAE5' }]}>
            <MaterialCommunityIcons name="hand-heart" size={26} color="#059669" />
          </View>
          <Text style={styles.actionTitle}>Volunteer</Text>
          <Text style={styles.actionDesc}>Coordination</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Rescue Missions */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeading}>Recent Rescue Activities</Text>
        <TouchableOpacity onPress={() => onNavigate('Rescue')}>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {recentRescues.map((rescue) => (
        <Card key={rescue.id} style={styles.rescueCard}>
          <View style={styles.rescueRow}>
            {rescue.photos && rescue.photos.length > 0 && (
              <Image source={{ uri: rescue.photos[0] }} style={styles.rescueThumb} />
            )}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={styles.rescueHeader}>
                <Text style={styles.animalTitle}>{rescue.animalType}</Text>
                <Text style={styles.rescueStatus}>{rescue.status}</Text>
              </View>
              <Text style={styles.rescueDesc} numberOfLines={2}>{rescue.description}</Text>
              <Text style={styles.rescueLocation}>📍 {rescue.location.address}</Text>
            </View>
          </View>
        </Card>
      ))}

      {/* Pets Waiting for Adoption */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeading}>Pets Waiting For Adoption</Text>
        <TouchableOpacity onPress={() => onNavigate('Adoption')}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.adoptionScroll}>
        {featuredAdoptions.map((pet) => (
          <TouchableOpacity
            key={pet.id}
            style={styles.petCard}
            onPress={() => onNavigate('Adoption')}
          >
            <Image source={{ uri: pet.photos[0] }} style={styles.petImage} />
            <View style={styles.petInfo}>
              <Text style={styles.petName}>{pet.name}</Text>
              <Text style={styles.petBreed}>{pet.breed || pet.type}</Text>
              <Text style={styles.petAge}>{pet.age} • {pet.gender}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  profileBtn: {
    marginLeft: 10,
  },
  emergencyBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 22,
  },
  emergencySub: {
    fontSize: 12,
    color: '#D1FAE5',
    marginTop: 4,
    marginBottom: 12,
  },
  emergencyBtn: {
    height: 42,
    marginVertical: 0,
  },
  pawBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 8,
  },
  seeAllText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '700',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  actionDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  rescueCard: {
    marginBottom: 10,
  },
  rescueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rescueThumb: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  rescueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  animalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  rescueStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  rescueDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  rescueLocation: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  adoptionScroll: {
    flexDirection: 'row',
    marginHorizontal: -4,
  },
  petCard: {
    width: 150,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    overflow: 'hidden',
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  petImage: {
    width: '100%',
    height: 110,
  },
  petInfo: {
    padding: 10,
  },
  petName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  petBreed: {
    fontSize: 12,
    color: COLORS.accent,
    fontWeight: '600',
  },
  petAge: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
