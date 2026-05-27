import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import usePatients from '../../hooks/usePatients';
import axios from 'axios';
import {
  Stethoscope,
  Activity,
  Heart,
  AlertTriangle,
  Users,
  FileText,
  Clock,
  TrendingUp,
  Brain,
  Calendar,
  RefreshCw
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import CriticalPatientsAlert from '../CriticalPatientsAlert';
import CriticalAlertsDashboard from '../CriticalAlertsDashboard';
import MediumPriorityPatients from '../MediumPriorityPatients';
import LowPriorityPatients from '../LowPriorityPatients';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { patients } = usePatients();
  const [stats, setStats] = useState({
    todayPatients: 0,
    criticalCases: 0,
    pendingDiagnoses: 0,
    avgConsultTime: 0
  });
  const [myPatients, setMyPatients] = useState([]);
  const [criticalPatients, setCriticalPatients] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorData();
  }, [patients, user]);

  // Recargar datos cada 30 segundos para actualizar pacientes nuevos
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDoctorData();
    }, 30000);

    return () => clearInterval(interval);
  }, [patients, user]);

  const fetchDoctorData = async () => {
    try {
      // Simular pacientes críticos para alertas
      const criticalPatientsData = patients
        .filter(p => (p.triage_level === 'critical' || p.triage_level === 'high') && p.assigned_doctor === user?.name)
        .slice(0, 3)
        .map(patient => ({
          id: patient.id,
          patient_name: `${patient.first_name} ${patient.last_name}`,
          first_name: patient.first_name,
          last_name: patient.last_name,
          ci: patient.ci,
          room: patient.room || 'Sin asignar',
          condition: 'Crítico',
          time: 'Hace 5 min',
          heart_rate: Math.floor(Math.random() * 20) + 90,
          temperature: (Math.random() * 2 + 37).toFixed(1),
          oxygen_saturation: Math.floor(Math.random() * 10) + 90,
          vitals: {
            heartRate: Math.floor(Math.random() * 20) + 90,
            bloodPressure: `${Math.floor(Math.random() * 20) + 130}/${Math.floor(Math.random() * 10) + 80}`,
            temperature: (Math.random() * 2 + 37).toFixed(1),
            oxygen: Math.floor(Math.random() * 10) + 90
          }
        }));
      setCriticalPatients(criticalPatientsData);

      // Simular estadísticas del médico
      const statsData = {
        todayPatients: patients.filter(p => p.assigned_doctor === user?.name).length,
        criticalCases: patients.filter(p => p.triage_level === 'critical' && p.assigned_doctor === user?.name).length,
        pendingDiagnoses: patients.filter(p => p.assigned_doctor === user?.name && p.triage_level === 'pending').length,
        avgConsultTime: 25
      };
      setStats(statsData);

      // Fetch patients data
      const doctorPatients = patients
        .filter(p => p.assigned_doctor === user?.name)
        .slice(0, 4);
      
      // Debug: Mostrar información de depuración
      console.log('Usuario actual:', user?.name);
      console.log('Todos los pacientes:', patients);
      console.log('Pacientes filtrados para médico:', doctorPatients);
      
      // Debug adicional: mostrar asignaciones de médicos
      patients.forEach(p => {
        console.log(`Paciente: ${p.first_name} ${p.last_name} - Médico asignado: "${p.assigned_doctor}" - ¿Coincide?: ${p.assigned_doctor === user?.name}`);
      });
      
      setMyPatients(doctorPatients.map((patient, index) => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`,
        ci: patient.ci,
        condition: patient.triage_level === 'critical' ? 'Crítico' : 
                 patient.triage_level === 'high' ? 'Grave' : 
                 patient.triage_level === 'medium' ? 'Estable' : 'Mejorando',
        lastVisit: patient.registration_date ? new Date(patient.registration_date).toLocaleDateString('es-ES') : 'N/A',
        nextAppointment: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES'),
        room: patient.room || 'Sin asignar',
        triage_level: patient.triage_level || 'pending'
      })));

      setConsultations([
        { time: '08:00', patient: 'Juan Pérez', type: 'Consulta General', duration: 20 },
        { time: '09:00', patient: 'María García', type: 'Seguimiento', duration: 30 },
        { time: '10:00', patient: 'Carlos López', type: 'Evaluación', duration: 25 },
        { time: '11:00', patient: 'Ana Martínez', type: 'Urgencia', duration: 35 },
        { time: '14:00', patient: 'Roberto Díaz', type: 'Consulta General', duration: 20 },
        { time: '15:00', patient: 'Laura Sánchez', type: 'Seguimiento', duration: 25 }
      ]);
    } catch (error) {
      console.error('Error fetching doctor data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Navigation functions
  const navigateToTriage = () => {
    window.location.href = '/triage';
  };

  const navigateToMedicalHistory = () => {
    window.location.href = '/medical-history';
  };

  const viewPatientDetails = (patientId) => {
    window.location.href = `/medical-history?patient=${patientId}`;
  };

  const doctorCards = [
    {
      title: 'Pacientes Hoy',
      value: stats.todayPatients,
      icon: Users,
      color: 'bg-blue-500',
      description: 'Consultas programadas'
    },
    {
      title: 'Casos Críticos',
      value: stats.criticalCases,
      icon: AlertTriangle,
      color: 'bg-red-500',
      description: 'Requieren atención inmediata'
    },
    {
      title: 'Diagnósticos Pendientes',
      value: stats.pendingDiagnoses,
      icon: FileText,
      color: 'bg-yellow-500',
      description: 'Esperando revisión'
    },
    {
      title: 'Tiempo Promedio',
      value: `${stats.avgConsultTime} min`,
      icon: Clock,
      color: 'bg-green-500',
      description: 'Por consulta'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando panel médico...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Critical Patients Alert */}
      <CriticalPatientsAlert criticalPatients={criticalPatients} />

      {/* Medium Priority Patients */}
      <MediumPriorityPatients patients={patients.filter(p => p.triage_level === 'medium' && p.assigned_doctor === user?.name).slice(0, 3)} />

      {/* Low Priority Patients */}
      <LowPriorityPatients patients={patients.filter(p => p.triage_level === 'low' && p.assigned_doctor === user?.name).slice(0, 3)} />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Bienvenido, Dr. {user?.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={fetchDoctorData}
            className="btn-secondary flex items-center gap-2"
            title="Recargar pacientes"
          >
            <RefreshCw className="w-4 h-4" />
            Recargar
          </button>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>
      </div>

      {/* Doctor Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {doctorCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-sm font-medium text-gray-900">{card.title}</p>
                <p className="text-xs text-gray-500">{card.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Critical Alerts Dashboard */}
      <CriticalAlertsDashboard />

      {/* Today's Schedule */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Consultas de Hoy</h3>
        <div className="space-y-3">
          {consultations.map((consultation, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="font-medium text-gray-900">{consultation.time}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{consultation.patient}</p>
                  <p className="text-sm text-gray-600">{consultation.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{consultation.duration} min</span>
                <button className="btn-secondary text-xs px-3 py-1">
                  Ver Detalles
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* My Patients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mis Pacientes</h3>
          <div className="space-y-3">
            {myPatients.map((patient, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{patient.name}</p>
                    <p className="text-sm text-gray-600">CI: {patient.ci}</p>
                    <p className="text-xs text-gray-500">Habitación: {patient.room}</p>
                    <p className="text-xs text-gray-500">Triage: {patient.triage_level}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                    patient.condition === 'Crítico' ? 'bg-red-100 text-red-800' :
                    patient.condition === 'Grave' ? 'bg-orange-100 text-orange-800' :
                    patient.condition === 'Mejorando' ? 'bg-green-100 text-green-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {patient.condition}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Próxima: {patient.nextAppointment}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <div className="card p-6 border-l-4 border-blue-500">
            <div className="flex items-center gap-3 mb-3">
              <Activity className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Sistema de Triage</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Evalúa y clasifica pacientes por urgencia
            </p>
            <button onClick={navigateToTriage} className="btn-primary w-full text-sm">
              Ir a Triage
            </button>
          </div>

          <div className="card p-6 border-l-4 border-green-500">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Historial Médico</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Accede a registros médicos de pacientes
            </p>
            <button onClick={navigateToMedicalHistory} className="btn-secondary w-full text-sm">
              Ver Historiales
            </button>
          </div>

          <div className="card p-6 border-l-4 border-purple-500">
            <div className="flex items-center gap-3 mb-3">
              <Brain className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">IA Asistente</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Recomendaciones inteligentes de diagnóstico
            </p>
            <button className="btn-secondary w-full text-sm">
              Activar IA
            </button>
          </div>
        </div>
      </div>

      {/* Medical Statistics */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas Médicas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">94%</div>
            <p className="text-sm text-gray-600 mt-1">Precisión Diagnóstica</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">4.8</div>
            <p className="text-sm text-gray-600 mt-1">Satisfacción Paciente</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">127</div>
            <p className="text-sm text-gray-600 mt-1">Pacientes Atendidos</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
