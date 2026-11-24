import {
  RescueReport,
  AdoptionAnimal,
  AdoptionApplication,
  Veterinarian,
  Appointment,
  MedicalRecord,
} from '../types';

export const SAMPLE_RESCUES: RescueReport[] = [
  {
    id: 'res_001',
    reporterId: 'user_reporter_1',
    reporterName: 'Carlos Morales',
    reporterPhone: '+1 555-234-8901',
    animalType: 'Dog',
    description: 'Golden retriever cross found near Central Park with a limping right hind leg and slight dehydration. Very gentle and friendly.',
    photos: [
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      latitude: 40.785091,
      longitude: -73.968285,
      address: 'Near East Meadow, Central Park, 5th Ave',
    },
    status: 'Pending',
    createdAt: Date.now() - 3600000 * 4,
    updatedAt: Date.now() - 3600000 * 4,
  },
  {
    id: 'res_002',
    reporterId: 'user_reporter_2',
    reporterName: 'Emily Clark',
    reporterPhone: '+1 555-893-1122',
    animalType: 'Cat',
    description: 'Kitten trapped under wooden pallet behind grocery store. Mewing continuously, seems scared but uninjured.',
    photos: [
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      latitude: 40.758896,
      longitude: -73.985130,
      address: '742 Broadway Avenue, Alleyway Entrance',
    },
    status: 'Rescue In Progress',
    volunteerId: 'vol_sarah_1',
    volunteerName: 'Sarah Jenkins',
    rescueNotes: 'Dispatching with carrier crate and canned wet food. ETA 15 minutes.',
    createdAt: Date.now() - 3600000 * 8,
    updatedAt: Date.now() - 3600000 * 2,
  },
  {
    id: 'res_003',
    reporterId: 'user_reporter_3',
    reporterName: 'Devon Patel',
    reporterPhone: '+1 555-439-0021',
    animalType: 'Other',
    description: 'Injured barn owl on roadside curb, wing looks bent.',
    photos: [
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      latitude: 40.712776,
      longitude: -74.005974,
      address: 'Hudson Greenway Trail marker #14',
    },
    status: 'Completed',
    volunteerId: 'vol_sarah_1',
    volunteerName: 'Sarah Jenkins',
    rescueNotes: 'Safely transported to Wildlife Sanctuary & Avian clinic for emergency splinting.',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 1,
  },
];

export const SAMPLE_ANIMALS: AdoptionAnimal[] = [
  {
    id: 'adopt_001',
    name: 'Bella',
    type: 'Dog',
    breed: 'Beagle Mix',
    age: '2 Years',
    gender: 'Female',
    healthInfo: 'Fully vaccinated, spayed, microchipped. Negative for heartworm.',
    description: 'Bella is a joyful, energetic pup who loves children and park strolls. Good on a leash and fully potty trained.',
    photos: [
      'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=600&q=80',
    ],
    status: 'Available',
    postedBy: 'PawRescue Central Shelter',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'adopt_002',
    name: 'Oliver',
    type: 'Cat',
    breed: 'Domestic Shorthair Tabby',
    age: '1.5 Years',
    gender: 'Male',
    healthInfo: 'Dewormed, rabies vaccinated, neutered.',
    description: 'Oliver loves sunny windowsills, gentle head rubs, and feather toys. Quiet and calm companion for apartments.',
    photos: [
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=80',
    ],
    status: 'Available',
    postedBy: 'PawRescue Volunteer Haven',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'adopt_003',
    name: 'Rocky',
    type: 'Dog',
    breed: 'German Shepherd / Husky',
    age: '3 Years',
    gender: 'Male',
    healthInfo: 'Up to date with DHPP, Rabies, Flea and Tick preventive applied.',
    description: 'Loyal guardian and loving protector. Ideal for active individuals or families with a fenced yard.',
    photos: [
      'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=600&q=80',
    ],
    status: 'Pending',
    postedBy: 'PawRescue Central Shelter',
    createdAt: Date.now() - 86400000 * 7,
  },
];

export const SAMPLE_APPLICATIONS: AdoptionApplication[] = [
  {
    id: 'app_001',
    animalId: 'adopt_003',
    animalName: 'Rocky',
    animalPhoto: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=600&q=80',
    applicantId: 'user_alex_1',
    applicantName: 'Alex Carter',
    applicantEmail: 'alex@pawrescue.org',
    applicantPhone: '+1 555-019-2834',
    housingType: 'House with large fenced yard',
    hasOtherPets: true,
    experienceDescription: 'Grew up with working shepherds and have 8 years experience in basic agility and positive reinforcement training.',
    status: 'Pending',
    createdAt: Date.now() - 3600000 * 12,
  },
];

export const SAMPLE_VETS: Veterinarian[] = [
  {
    id: 'vet_001',
    name: 'Dr. Priya Sharma, DVM',
    clinicName: 'Greenwood Animal Hospital & Trauma Center',
    specialization: 'Emergency Surgery & Canine Orthopedics',
    phone: '+1 555-882-9910',
    email: 'dr.sharma@greenwoodvet.com',
    address: '420 Lexington Ave, Suite 300, New York',
    experienceYears: 11,
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'vet_002',
    name: 'Dr. Michael Chen, DVM',
    clinicName: 'Paws & Whiskers Wellness Care',
    specialization: 'Feline Internal Medicine & Preventive Care',
    phone: '+1 555-341-7788',
    email: 'chen.m@pawsandwhiskers.org',
    address: '115 W 23rd St, Manhattan',
    experienceYears: 8,
    rating: 4.8,
    avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'vet_003',
    name: 'Dr. Olivia Martinez, VMD',
    clinicName: 'Metropolitan Exotic & Small Animal Clinic',
    specialization: 'Avian, Wildlife & Exotic Medicine',
    phone: '+1 555-612-4450',
    email: 'dr.martinez@metroexotics.com',
    address: '88 Riverview Terrace, Queens',
    experienceYears: 14,
    rating: 5.0,
    avatarUrl: 'https://images.unsplash.com/photo-1594824813511-6677f51663f7?auto=format&fit=crop&w=400&q=80',
  },
];

export const SAMPLE_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt_001',
    userId: 'user_alex_1',
    userName: 'Alex Carter',
    userPhone: '+1 555-019-2834',
    vetId: 'vet_001',
    vetName: 'Dr. Priya Sharma, DVM',
    clinicName: 'Greenwood Animal Hospital & Trauma Center',
    petName: 'Rusty',
    animalType: 'Dog',
    preferredDate: '2026-11-28',
    preferredTime: '10:30 AM',
    reason: 'Annual vaccination booster and orthopedic hip checkup.',
    status: 'Confirmed',
    createdAt: Date.now() - 86400000,
  },
];

export const SAMPLE_RECORDS: MedicalRecord[] = [
  {
    id: 'rec_001',
    animalName: 'Rusty',
    ownerId: 'user_alex_1',
    ownerName: 'Alex Carter',
    vetId: 'vet_001',
    vetName: 'Dr. Priya Sharma, DVM',
    diagnosis: 'Mild early hip dysplasia; minor inflammation of joint cartilage.',
    treatment: 'Prescribed Glucosamine/Chondroitin chewables and recommended 20-min daily leash walking.',
    vaccinations: ['Rabies 3-Yr', 'DHPP Booster', 'Bordetella'],
    date: '2026-10-15',
    notes: 'Patient responded well to physical exam. Weight is healthy at 28.5 kg.',
    createdAt: Date.now() - 86400000 * 40,
  },
];

export const seedInitialDataIfEmpty = (
  callback: (seeded: {
    rescues: RescueReport[];
    animals: AdoptionAnimal[];
    applications: AdoptionApplication[];
    vets: Veterinarian[];
    appointments: Appointment[];
    records: MedicalRecord[];
  }) => void
) => {
  callback({
    rescues: SAMPLE_RESCUES,
    animals: SAMPLE_ANIMALS,
    applications: SAMPLE_APPLICATIONS,
    vets: SAMPLE_VETS,
    appointments: SAMPLE_APPOINTMENTS,
    records: SAMPLE_RECORDS,
  });
};
