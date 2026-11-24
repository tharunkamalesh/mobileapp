import { localDb } from './localDatabase';
import {
  RescueReport,
  AdoptionAnimal,
  AdoptionApplication,
  Veterinarian,
  Appointment,
  MedicalRecord,
} from '../types';

// =================== RESCUE SERVICES ===================
export const createRescueReport = async (reportData: Omit<RescueReport, 'id' | 'createdAt' | 'updatedAt'>) => {
  const item = await localDb.addRescue(reportData);
  return item.id;
};

export const subscribeToRescueReports = (callback: (reports: RescueReport[]) => void) => {
  localDb.getRescues().then(callback);
  return () => {};
};

export const updateRescueStatus = async (
  reportId: string,
  status: RescueReport['status'],
  volunteerData?: { volunteerId: string; volunteerName: string; rescueNotes?: string }
) => {
  await localDb.updateRescue(reportId, status, volunteerData);
};

// =================== ADOPTION SERVICES ===================
export const createAdoptionAnimal = async (animal: Omit<AdoptionAnimal, 'id' | 'createdAt'>) => {
  const item = await localDb.addAnimal(animal);
  return item.id;
};

export const subscribeToAdoptionAnimals = (callback: (animals: AdoptionAnimal[]) => void) => {
  localDb.getAnimals().then(callback);
  return () => {};
};

export const submitAdoptionApplication = async (
  appData: Omit<AdoptionApplication, 'id' | 'status' | 'createdAt'>
) => {
  const item = await localDb.submitApplication(appData);
  return item.id;
};

export const subscribeToAdoptionApplications = (callback: (apps: AdoptionApplication[]) => void) => {
  localDb.getApplications().then(callback);
  return () => {};
};

export const updateAdoptionAppStatus = async (
  appId: string,
  status: 'Approved' | 'Rejected',
  animalId?: string
) => {
  await localDb.updateApplicationStatus(appId, status, animalId);
};

// =================== VETERINARY SERVICES ===================
export const subscribeToVeterinarians = (callback: (vets: Veterinarian[]) => void) => {
  localDb.getVets().then(callback);
  return () => {};
};

export const registerVeterinarianProfile = async (vetData: Veterinarian) => {
  await localDb.registerVet(vetData);
};

export const bookAppointment = async (apptData: Omit<Appointment, 'id' | 'status' | 'createdAt'>) => {
  const item = await localDb.bookAppointment(apptData);
  return item.id;
};

export const subscribeToAppointments = (
  filterField: 'userId' | 'vetId' | 'all',
  filterValue: string,
  callback: (appointments: Appointment[]) => void
) => {
  localDb.getAppointments().then(callback);
  return () => {};
};

export const addMedicalRecord = async (record: Omit<MedicalRecord, 'id' | 'createdAt'>) => {
  const item = await localDb.addRecord(record);
  return item.id;
};

export const subscribeToMedicalRecords = (callback: (records: MedicalRecord[]) => void) => {
  localDb.getRecords().then(callback);
  return () => {};
};

// =================== IMAGE UPLOAD ===================
export const uploadImageUri = async (uri: string, _path: string): Promise<string> => {
  return uri;
};
