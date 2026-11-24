import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserProfile,
  RescueReport,
  AdoptionAnimal,
  AdoptionApplication,
  Veterinarian,
  Appointment,
  MedicalRecord,
} from '../types';

const STORAGE_KEYS = {
  USERS: '@pawrescue_users',
  CURRENT_USER: '@pawrescue_current_user',
  RESCUES: '@pawrescue_rescues',
  ANIMALS: '@pawrescue_animals',
  APPLICATIONS: '@pawrescue_applications',
  VETS: '@pawrescue_vets',
  APPOINTMENTS: '@pawrescue_appointments',
  RECORDS: '@pawrescue_records',
};

// Generic helpers
const getItem = async <T>(key: string, defaultValue: T): Promise<T> => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setItem = async <T>(key: string, value: T): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write error:', e);
  }
};

// =================== AUTHENTICATION ENGINE ===================
export const localAuth = {
  getCurrentUser: async (): Promise<UserProfile | null> => {
    return getItem<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null);
  },

  register: async (
    email: string,
    pass: string,
    displayName: string,
    role: UserProfile['role'],
    phone?: string
  ): Promise<UserProfile> => {
    const users = await getItem<Record<string, { profile: UserProfile; pass: string }>>(
      STORAGE_KEYS.USERS,
      {}
    );

    const normalizedEmail = email.trim().toLowerCase();
    if (users[normalizedEmail]) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser: UserProfile = {
      uid: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      email: normalizedEmail,
      displayName: displayName.trim(),
      role: role === 'admin' ? 'general' : role, // Admin cannot be self-selected
      phone: phone?.trim(),
      createdAt: Date.now(),
    };

    users[normalizedEmail] = { profile: newUser, pass };
    await setItem(STORAGE_KEYS.USERS, users);
    await setItem(STORAGE_KEYS.CURRENT_USER, newUser);
    return newUser;
  },

  login: async (email: string, pass: string): Promise<UserProfile> => {
    const users = await getItem<Record<string, { profile: UserProfile; pass: string }>>(
      STORAGE_KEYS.USERS,
      {}
    );

    const normalizedEmail = email.trim().toLowerCase();
    const existing = users[normalizedEmail];

    if (!existing) {
      throw new Error('No account found with this email. Please register first.');
    }

    if (existing.pass !== pass) {
      throw new Error('Incorrect password. Please try again.');
    }

    await setItem(STORAGE_KEYS.CURRENT_USER, existing.profile);
    return existing.profile;
  },

  logout: async (): Promise<void> => {
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  resetPassword: async (email: string): Promise<void> => {
    const users = await getItem<Record<string, any>>(STORAGE_KEYS.USERS, {});
    const normalizedEmail = email.trim().toLowerCase();
    if (!users[normalizedEmail]) {
      throw new Error('Email address not registered.');
    }
  },
};

// =================== DATA & RECORD STORAGE ===================
export const localDb = {
  // --- Rescues ---
  getRescues: async (): Promise<RescueReport[]> => {
    return getItem<RescueReport[]>(STORAGE_KEYS.RESCUES, []);
  },

  addRescue: async (report: Omit<RescueReport, 'id' | 'createdAt' | 'updatedAt'>): Promise<RescueReport> => {
    const list = await getItem<RescueReport[]>(STORAGE_KEYS.RESCUES, []);
    const now = Date.now();
    const newEntry: RescueReport = {
      ...report,
      id: 'res_' + now,
      createdAt: now,
      updatedAt: now,
    };
    list.unshift(newEntry);
    await setItem(STORAGE_KEYS.RESCUES, list);
    return newEntry;
  },

  updateRescue: async (
    reportId: string,
    status: RescueReport['status'],
    volunteerData?: { volunteerId: string; volunteerName: string; rescueNotes?: string }
  ): Promise<void> => {
    const list = await getItem<RescueReport[]>(STORAGE_KEYS.RESCUES, []);
    const updated = list.map((r) => {
      if (r.id === reportId) {
        return {
          ...r,
          status,
          updatedAt: Date.now(),
          ...(volunteerData || {}),
        };
      }
      return r;
    });
    await setItem(STORAGE_KEYS.RESCUES, updated);
  },

  // --- Adoptions ---
  getAnimals: async (): Promise<AdoptionAnimal[]> => {
    return getItem<AdoptionAnimal[]>(STORAGE_KEYS.ANIMALS, []);
  },

  addAnimal: async (animal: Omit<AdoptionAnimal, 'id' | 'createdAt'>): Promise<AdoptionAnimal> => {
    const list = await getItem<AdoptionAnimal[]>(STORAGE_KEYS.ANIMALS, []);
    const newEntry: AdoptionAnimal = {
      ...animal,
      id: 'adopt_' + Date.now(),
      createdAt: Date.now(),
    };
    list.unshift(newEntry);
    await setItem(STORAGE_KEYS.ANIMALS, list);
    return newEntry;
  },

  getApplications: async (): Promise<AdoptionApplication[]> => {
    return getItem<AdoptionApplication[]>(STORAGE_KEYS.APPLICATIONS, []);
  },

  submitApplication: async (
    appData: Omit<AdoptionApplication, 'id' | 'status' | 'createdAt'>
  ): Promise<AdoptionApplication> => {
    const list = await getItem<AdoptionApplication[]>(STORAGE_KEYS.APPLICATIONS, []);
    const newEntry: AdoptionApplication = {
      ...appData,
      id: 'app_' + Date.now(),
      status: 'Pending',
      createdAt: Date.now(),
    };
    list.unshift(newEntry);
    await setItem(STORAGE_KEYS.APPLICATIONS, list);
    return newEntry;
  },

  updateApplicationStatus: async (
    appId: string,
    status: 'Approved' | 'Rejected',
    animalId?: string
  ): Promise<void> => {
    const apps = await getItem<AdoptionApplication[]>(STORAGE_KEYS.APPLICATIONS, []);
    const updatedApps = apps.map((a) => (a.id === appId ? { ...a, status } : a));
    await setItem(STORAGE_KEYS.APPLICATIONS, updatedApps);

    if (status === 'Approved' && animalId) {
      const animals = await getItem<AdoptionAnimal[]>(STORAGE_KEYS.ANIMALS, []);
      const updatedAnimals = animals.map((an) => (an.id === animalId ? { ...an, status: 'Adopted' as const } : an));
      await setItem(STORAGE_KEYS.ANIMALS, updatedAnimals);
    }
  },

  // --- Veterinarians ---
  getVets: async (): Promise<Veterinarian[]> => {
    return getItem<Veterinarian[]>(STORAGE_KEYS.VETS, []);
  },

  registerVet: async (vet: Veterinarian): Promise<void> => {
    const list = await getItem<Veterinarian[]>(STORAGE_KEYS.VETS, []);
    const idx = list.findIndex((v) => v.id === vet.id);
    if (idx >= 0) {
      list[idx] = vet;
    } else {
      list.push(vet);
    }
    await setItem(STORAGE_KEYS.VETS, list);
  },

  // --- Appointments ---
  getAppointments: async (): Promise<Appointment[]> => {
    return getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  },

  bookAppointment: async (apptData: Omit<Appointment, 'id' | 'status' | 'createdAt'>): Promise<Appointment> => {
    const list = await getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
    const newEntry: Appointment = {
      ...apptData,
      id: 'apt_' + Date.now(),
      status: 'Pending',
      createdAt: Date.now(),
    };
    list.unshift(newEntry);
    await setItem(STORAGE_KEYS.APPOINTMENTS, list);
    return newEntry;
  },

  // --- Medical Records ---
  getRecords: async (): Promise<MedicalRecord[]> => {
    return getItem<MedicalRecord[]>(STORAGE_KEYS.RECORDS, []);
  },

  addRecord: async (recordData: Omit<MedicalRecord, 'id' | 'createdAt'>): Promise<MedicalRecord> => {
    const list = await getItem<MedicalRecord[]>(STORAGE_KEYS.RECORDS, []);
    const newEntry: MedicalRecord = {
      ...recordData,
      id: 'rec_' + Date.now(),
      createdAt: Date.now(),
    };
    list.unshift(newEntry);
    await setItem(STORAGE_KEYS.RECORDS, list);
    return newEntry;
  },
};
