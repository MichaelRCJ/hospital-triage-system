import { useState, useEffect } from 'react';

// Datos simulados de pacientes registrados por enfermeros
const initialRegisteredPatients = [
  {
    id: 1,
    first_name: 'Juan',
    last_name: 'Pérez',
    ci: '12345678',
    room: 'Sala 101',
    registered_by: 'Enfermero García',
    registration_date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    assigned_doctor: 'Dr. Juan Pérez',
    triage_level: 'medium',
    chief_complaint: 'Dolor abdominal',
    allergies: 'Penicilina',
    status: 'active'
  },
  {
    id: 2,
    first_name: 'María',
    last_name: 'García',
    ci: '87654321',
    room: 'Sala 102',
    registered_by: 'Enfermero López',
    registration_date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    assigned_doctor: 'Dra. Ana Martínez',
    triage_level: 'high',
    chief_complaint: 'Dificultad respiratoria',
    allergies: 'Ninguna conocida',
    status: 'active'
  },
  {
    id: 3,
    first_name: 'Carlos',
    last_name: 'López',
    ci: '45678912',
    room: 'UCI 1',
    registered_by: 'Enfermero Sánchez',
    registration_date: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    assigned_doctor: 'Dr. Juan Pérez',
    triage_level: 'critical',
    chief_complaint: 'Dolor torácico',
    allergies: 'Sulfonamidas',
    status: 'critical'
  },
  {
    id: 4,
    first_name: 'Ana',
    last_name: 'Martínez',
    ci: '78912345',
    room: 'Sala 103',
    registered_by: 'Enfermero Díaz',
    registration_date: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    assigned_doctor: 'Dra. Ana Martínez',
    triage_level: 'low',
    chief_complaint: 'Dolor de cabeza',
    allergies: 'AINE',
    status: 'stable'
  },
  {
    id: 5,
    first_name: 'Roberto',
    last_name: 'Díaz',
    ci: '32165498',
    room: 'Sala 104',
    registered_by: 'Enfermero Pérez',
    registration_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    assigned_doctor: 'Dr. Juan Pérez',
    triage_level: 'medium',
    chief_complaint: 'Fiebre y tos',
    allergies: 'Ninguna conocida',
    status: 'stable'
  },
  {
    id: 6,
    first_name: 'Amilo',
    last_name: 'Martinez',
    ci: '045+51688',
    gender: 'Femenino',
    blood_type: 'B-',
    room: 'Sala 105',
    registered_by: 'Enfermero García',
    registration_date: new Date().toISOString(),
    assigned_doctor: 'Dr. Juan Pérez',
    triage_level: 'medium',
    chief_complaint: 'fagsd',
    allergies: 'Ninguna conocida',
    status: 'active'
  }
];

const usePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar pacientes desde localStorage si existen, si no usar datos iniciales
    const savedPatients = localStorage.getItem('registeredPatients');
    
    if (savedPatients) {
      // Si hay datos guardados, cargarlos
      setPatients(JSON.parse(savedPatients));
    } else {
      // Si no hay datos guardados, cargar datos iniciales
      setPatients(initialRegisteredPatients);
      localStorage.setItem('registeredPatients', JSON.stringify(initialRegisteredPatients));
    }
    
    setLoading(false);
  }, []);

  const addPatient = (patientData) => {
    const newPatient = {
      id: patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1,
      ...patientData,
      registration_date: new Date().toISOString(),
      status: 'active'
    };
    
    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);
    localStorage.setItem('registeredPatients', JSON.stringify(updatedPatients));
    
    return newPatient;
  };

  const updatePatient = (patientId, updates) => {
    const updatedPatients = patients.map(patient =>
      patient.id === patientId ? { ...patient, ...updates } : patient
    );
    
    setPatients(updatedPatients);
    localStorage.setItem('registeredPatients', JSON.stringify(updatedPatients));
    
    return updatedPatients.find(p => p.id === patientId);
  };

  const deletePatient = (patientId) => {
    const updatedPatients = patients.filter(patient => patient.id !== patientId);
    setPatients(updatedPatients);
    localStorage.setItem('registeredPatients', JSON.stringify(updatedPatients));
  };

  const getPatientById = (patientId) => {
    return patients.find(patient => patient.id === patientId);
  };

  const getPatientsByDoctor = (doctorName) => {
    return patients.filter(patient => patient.assigned_doctor === doctorName);
  };

  const getPatientsByStatus = (status) => {
    return patients.filter(patient => patient.status === status);
  };

  const getPatientsByTriageLevel = (triageLevel) => {
    return patients.filter(patient => patient.triage_level === triageLevel);
  };

  return {
    patients,
    loading,
    addPatient,
    updatePatient,
    deletePatient,
    getPatientById,
    getPatientsByDoctor,
    getPatientsByStatus,
    getPatientsByTriageLevel
  };
};

export default usePatients;
