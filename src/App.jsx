import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import PatientRegistration from './components/PatientRegistration';
import TriageSystem from './components/TriageSystem';
import MedicalHistory from './components/MedicalHistory';
import Reports from './components/Reports';
import UserManagement from './components/UserManagement';
import PatientMonitoring from './components/PatientMonitoring';
import MedicationAdministration from './components/MedicationAdministration';
import SystemSettings from './components/SystemSettings';
import AuditLogs from './components/AuditLogs';
import BackupMaintenance from './components/BackupMaintenance';
import Appointments from './components/Appointments';
import VitalSigns from './components/VitalSigns';
import WoundCare from './components/WoundCare';
import InfectionControl from './components/InfectionControl';
import DischargePlanning from './components/DischargePlanning';
import Prescriptions from './components/Prescriptions';
import LabResults from './components/LabResults';
import EmergencyResponse from './components/EmergencyResponse';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando sistema...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/patients" element={<PatientRegistration />} />
            <Route path="/triage" element={<TriageSystem />} />
            <Route path="/medical-history" element={<MedicalHistory />} />
            <Route path="/reports" element={<Reports />} />
            
            {/* Rutas de Administrador */}
            {user.role === 'admin' && (
              <>
                <Route path="/users" element={<UserManagement />} />
                <Route path="/system-settings" element={<SystemSettings />} />
                <Route path="/audit-logs" element={<AuditLogs />} />
                <Route path="/backup" element={<BackupMaintenance />} />
              </>
            )}
            
            {/* Rutas de Médico */}
            {user.role === 'doctor' && (
              <>
                <Route path="/appointments" element={<Appointments />} />
                <Route path="/prescriptions" element={<Prescriptions />} />
                <Route path="/lab-results" element={<LabResults />} />
                <Route path="/emergency" element={<EmergencyResponse />} />
              </>
            )}
            
            {/* Rutas de Enfermero */}
            {user.role === 'nurse' && (
              <>
                <Route path="/vital-signs" element={<VitalSigns />} />
                <Route path="/patient-monitoring" element={<PatientMonitoring />} />
                <Route path="/medication-admin" element={<MedicationAdministration />} />
                <Route path="/wound-care" element={<WoundCare />} />
                <Route path="/infection-control" element={<InfectionControl />} />
                <Route path="/discharge-planning" element={<DischargePlanning />} />
              </>
            )}
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
