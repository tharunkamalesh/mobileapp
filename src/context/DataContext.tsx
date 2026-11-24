import React, { createContext, useContext, useState, useEffect } from 'react';
import { localDb } from '../services/localDatabase';
import {
  RescueReport,
  AdoptionAnimal,
  AdoptionApplication,
  Veterinarian,
  Appointment,
  MedicalRecord,
} from '../types';

interface DataContextType {
  rescueReports: RescueReport[];
  adoptionAnimals: AdoptionAnimal[];
  adoptionApplications: AdoptionApplication[];
  veterinarians: Veterinarian[];
  appointments: Appointment[];
  medicalRecords: MedicalRecord[];
  refreshData: () => Promise<void>;
  loading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rescueReports, setRescueReports] = useState<RescueReport[]>([]);
  const [adoptionAnimals, setAdoptionAnimals] = useState<AdoptionAnimal[]>([]);
  const [adoptionApplications, setAdoptionApplications] = useState<AdoptionApplication[]>([]);
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [rescues, animals, apps, vets, appts, records] = await Promise.all([
        localDb.getRescues(),
        localDb.getAnimals(),
        localDb.getApplications(),
        localDb.getVets(),
        localDb.getAppointments(),
        localDb.getRecords(),
      ]);

      setRescueReports(rescues);
      setAdoptionAnimals(animals);
      setAdoptionApplications(apps);
      setVeterinarians(vets);
      setAppointments(appts);
      setMedicalRecords(records);
    } catch (e) {
      console.error('Failed to load local database tables:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <DataContext.Provider
      value={{
        rescueReports,
        adoptionAnimals,
        adoptionApplications,
        veterinarians,
        appointments,
        medicalRecords,
        refreshData: loadAll,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
