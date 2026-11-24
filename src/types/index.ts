export type UserRole = 'general' | 'volunteer' | 'veterinarian' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  createdAt: number;
  approved?: boolean; // For vet or volunteer verification if needed
}

export type AnimalType = 'Dog' | 'Cat' | 'Other';

export type RescueStatus = 'Pending' | 'Accepted' | 'Rescue In Progress' | 'Rescued' | 'Completed';

export interface LocationCoords {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface RescueReport {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterPhone?: string;
  animalType: AnimalType;
  description: string;
  photos: string[];
  location: LocationCoords;
  status: RescueStatus;
  volunteerId?: string;
  volunteerName?: string;
  rescueNotes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AdoptionAnimal {
  id: string;
  name: string;
  type: AnimalType;
  breed?: string;
  age: string;
  gender: 'Male' | 'Female';
  healthInfo: string;
  description: string;
  photos: string[];
  status: 'Available' | 'Pending' | 'Adopted';
  postedBy: string;
  createdAt: number;
}

export interface AdoptionApplication {
  id: string;
  animalId: string;
  animalName: string;
  animalPhoto?: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  housingType: string;
  hasOtherPets: boolean;
  experienceDescription: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminNotes?: string;
  createdAt: number;
}

export interface Veterinarian {
  id: string; // matches user uid
  name: string;
  clinicName: string;
  specialization: string;
  phone: string;
  email: string;
  address: string;
  experienceYears: number;
  rating?: number;
  avatarUrl?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  vetId: string;
  vetName: string;
  clinicName: string;
  petName: string;
  animalType: AnimalType;
  preferredDate: string;
  preferredTime: string;
  reason: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: number;
}

export interface MedicalRecord {
  id: string;
  animalName: string;
  ownerId?: string;
  ownerName?: string;
  vetId: string;
  vetName: string;
  diagnosis: string;
  treatment: string;
  vaccinations: string[];
  date: string;
  notes?: string;
  createdAt: number;
}

export interface AppNotification {
  id: string;
  recipientId: string; // or 'all_volunteers', 'all_admins'
  title: string;
  message: string;
  type: 'rescue' | 'adoption' | 'appointment' | 'general';
  read: boolean;
  createdAt: number;
  data?: Record<string, any>;
}
