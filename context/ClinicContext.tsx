
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Appointment, Therapist, TreatmentItem, AppointmentStatus, TherapyCategory, UserRole } from '../types.ts';
import { useAuth } from './AuthContext.tsx';

interface ClinicContextType {
  appointments: Appointment[];
  therapists: Therapist[];
  treatmentItems: TreatmentItem[];
  addAppointment: (app: Appointment) => void;
  updateAppointment: (id: string, app: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  updateStatus: (id: string, status: AppointmentStatus) => void;
  loading: boolean;
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [treatmentItems, setTreatmentItems] = useState<TreatmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedApps = localStorage.getItem('clinic_appointments');
    const savedTherapists = localStorage.getItem('clinic_therapists');
    const savedItems = localStorage.getItem('clinic_items');

    if (savedApps) setAppointments(JSON.parse(savedApps));
    if (savedTherapists) setTherapists(JSON.parse(savedTherapists));
    if (savedItems) setTreatmentItems(JSON.parse(savedItems));
    
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('clinic_appointments', JSON.stringify(appointments));
    }
  }, [appointments, loading]);

  const addAppointment = (app: Appointment) => {
    setAppointments(prev => [...prev, app]);
  };

  const updateAppointment = (id: string, appData: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...appData, lastUpdated: Date.now() } : a));
  };

  const deleteAppointment = (id: string) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
  };

  const updateStatus = (id: string, status: AppointmentStatus) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status, lastUpdated: Date.now() } : a));
  };

  const filteredAppointments = useMemo(() => {
    if (!user) return [];
    if (user.role === UserRole.THERAPIST) {
      return appointments.filter(app => app.therapistId === user.id);
    }
    return appointments;
  }, [appointments, user]);

  return (
    <ClinicContext.Provider value={{ 
      appointments: filteredAppointments, 
      therapists, 
      treatmentItems,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      updateStatus,
      loading
    }}>
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (context === undefined) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};
