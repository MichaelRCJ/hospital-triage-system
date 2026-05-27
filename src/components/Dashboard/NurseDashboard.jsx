import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import usePatients from '../../hooks/usePatients';
import axios from 'axios';
import {
  Heart,
  Activity,
  Users,
  Thermometer,
  Wind,
  Clock,
  AlertTriangle,
  UserPlus,
  Stethoscope,
  TrendingUp
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const NurseDashboard = () => {
  const { user } = useAuth();
  const { patients } = usePatients();
  const [stats, setStats] = useState({
    patientsToday: 0,
    vitalSignsTaken: 0,
    pendingTasks: 0,
    avgResponseTime: 0
  });
  const [vitalSigns, setVitalSigns] = useState([]);
  const [patientQueue, setPatientQueue] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNurseData();
  }, [patients]);

  const fetchNurseData = async () => {
    try {
      // Simular estadísticas de enfermero
      const statsData = {
        todayPatients: patients.length,
        pendingTriage: patients.filter(p => p.triage_level === 'pending').length,
        vitalsRecorded: patients.filter(p => p.triage_vitals).length,
        avgResponseTime: 8
      };
      setStats(statsData);

      // Fetch patients data for queue
      const nursePatients = patients.slice(0, 4);
      
      setPatientQueue(nursePatients.map((patient, index) => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`,
        priority: index === 0 ? 'Alta' : index === 1 ? 'Media' : index === 2 ? 'Baja' : 'Alta',
        waitTime: Math.floor(Math.random() * 30) + 5,
        reason: 'Consulta general',
        room: `Consulta ${index + 1}`
      })));

      setVitalSigns([
        { time: '06:00', temperature: 36.5, heartRate: 72, pressure: '120/80', oxygen: 98, patient: 'Juan Pérez' },
        { time: '08:00', temperature: 37.2, heartRate: 85, pressure: '130/85', oxygen: 96, patient: 'María García' },
        { time: '10:00', temperature: 36.8, heartRate: 78, pressure: '125/82', oxygen: 97, patient: 'Carlos López' },
        { time: '12:00', temperature: 37.5, heartRate: 90, pressure: '135/88', oxygen: 95, patient: 'Ana Martínez' },
        { time: '14:00', temperature: 36.9, heartRate: 75, pressure: '122/80', oxygen: 98, patient: 'Roberto Díaz' },
        { time: '16:00', temperature: 37.1, heartRate: 82, pressure: '128/84', oxygen: 96, patient: 'Laura Sánchez' }
      ]);

      setPatientQueue([
        { id: 1, name: 'Juan Pérez', priority: 'Alta', waitTime: 15, reason: 'Dolor torácico', room: 'Consulta 1' },
        { id: 2, name: 'María García', priority: 'Media', waitTime: 8, reason: 'Control rutina', room: 'Consulta 2' },
        { id: 3, name: 'Carlos López', priority: 'Baja', waitTime: 25, reason: 'Revisión post-operatoria', room: 'Consulta 3' },
        { id: 4, name: 'Ana Martínez', priority: 'Alta', waitTime: 5, reason: 'Dificultad respiratoria', room: 'Urgencias' }
      ]);

      setTasks([
        { id: 1, task: 'Tomar signos vitales - Sala A', priority: 'Alta', completed: false },
        { id: 2, task: 'Administrar medicación - Paciente 203', priority: 'Alta', completed: false },
        { id: 3, task: 'Curar herida - Paciente 105', priority: 'Media', completed: false },
        { id: 4, task: 'Preparar equipo para cirugía', priority: 'Alta', completed: true },
        { id: 5, task: 'Actualizar historiales - Sala B', priority: 'Media', completed: false },
        { id: 6, task: 'Control de glucosa - Paciente 301', priority: 'Baja', completed: false },
        { id: 7, task: 'Limpieza de área - Consultorio 2', priority: 'Baja', completed: true }
      ]);
    } catch (error) {
      console.error('Error fetching nurse data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Navigation functions
  const navigateToPatientRegistration = () => {
    window.location.href = '/patients';
  };

  const navigateToVitalSigns = () => {
    window.location.href = '/triage';
  };

  const viewPatientStatus = (patientId) => {
    window.location.href = `/triage?patient=${patientId}`;
  };

  const toggleTask = (taskId) => {
    const updatedTasks = [...tasks];
    const taskIndex = updatedTasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      updatedTasks[taskIndex].completed = !updatedTasks[taskIndex].completed;
      setTasks(updatedTasks);
    }
  };

  const nurseCards = [
    {
      title: 'Pacientes Hoy',
      value: stats.patientsToday,
      icon: Users,
      color: 'bg-green-500',
      description: 'Bajo mi cuidado'
    },
    {
      title: 'Signos Vitales',
      value: stats.vitalSignsTaken,
      icon: Heart,
      color: 'bg-blue-500',
      description: 'Registrados hoy'
    },
    {
      title: 'Tareas Pendientes',
      value: stats.pendingTasks,
      icon: Clock,
      color: 'bg-yellow-500',
      description: 'Por completar'
    },
    {
      title: 'Tiempo Respuesta',
      value: `${stats.avgResponseTime} min`,
      icon: Activity,
      color: 'bg-purple-500',
      description: 'Promedio de atención'
    }
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Alta': return 'bg-red-100 text-red-800 border-red-200';
      case 'Media': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Baja': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando panel de enfermería...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel de Enfermería</h1>
          <p className="text-gray-600">
            Enf. {user?.name} - Gestión de pacientes y cuidados
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-lg text-sm">
            <Heart className="w-4 h-4" />
            Enfermero
          </div>
        </div>
      </div>

      {/* Nurse Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {nurseCards.map((card, index) => {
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

      {/* Patient Queue */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cola de Pacientes</h3>
        <div className="space-y-3">
          {patientQueue.map((patient, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{patient.name}</p>
                  <p className="text-sm text-gray-600">{patient.reason} - {patient.room}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(patient.priority)}`}>
                  {patient.priority}
                </span>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Clock className="w-3 h-3" />
                  {patient.waitTime} min
                </div>
                <button onClick={() => viewPatientStatus(patient.id)} className="btn-secondary text-xs px-3 py-1">
                  Atender
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vital Signs and Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Vital Signs */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Signos Vitales Recientes</h3>
          <div className="space-y-3">
            {vitalSigns.slice(0, 4).map((vital, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900">{vital.patient}</p>
                  <span className="text-sm text-gray-500">{vital.time}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-red-500" />
                    <span className="text-gray-700">{vital.temperature}°C</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-600" />
                    <span className="text-gray-700">{vital.heartRate} lpm</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-blue-500" />
                    <span className="text-gray-700">{vital.pressure}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3 text-blue-600" />
                    <span className="text-gray-700">{vital.oxygen}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tareas del Turno</h3>
          <div className="space-y-3">
            {tasks.map((task, index) => (
              <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${
                task.completed ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="rounded"
                  />
                  <div className="flex-1">
                    <p className={`font-medium ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                      {task.task}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-3 mb-3">
            <UserPlus className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Registrar Paciente</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Agrega nuevos pacientes al sistema
          </p>
          <button onClick={navigateToPatientRegistration} className="btn-primary w-full text-sm">
            Nuevo Registro
          </button>
        </div>

        <div className="card p-6 border-l-4 border-blue-500">
          <div className="flex items-center gap-3 mb-3">
            <Heart className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Signos Vitales</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Registra signos vitales de pacientes
          </p>
          <button onClick={navigateToVitalSigns} className="btn-secondary w-full text-sm">
            Tomar Signos
          </button>
        </div>

        <div className="card p-6 border-l-4 border-purple-500">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Estado Pacientes</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Revisa estado actual de pacientes
          </p>
          <button onClick={() => window.location.href = '/patients'} className="btn-secondary w-full text-sm">
            Ver Estados
          </button>
        </div>
      </div>

      {/* Nursing Statistics */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas de Enfermería</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">98%</div>
            <p className="text-sm text-gray-600 mt-1">Tareas Completadas</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">6.2</div>
            <p className="text-sm text-gray-600 mt-1">Promedio Signos/Día</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">4.9</div>
            <p className="text-sm text-gray-600 mt-1">Satisfacción Paciente</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">12</div>
            <p className="text-sm text-gray-600 mt-1">Pacientes Activos</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseDashboard;
