import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  FileText,
  Calendar,
  Clock,
  Users,
  Phone,
  MapPin,
  Activity,
  Heart,
  Zap,
  Shield,
  CheckCircle,
  Eye
} from 'lucide-react';
import Notification from './Notification';

const EmergencyResponse = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  const { patients: registeredPatients } = usePatients();
  
  const [emergencies, setEmergencies] = useState([]);
  const [filteredEmergencies, setFilteredEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    emergency_type: '',
    description: '',
    priority: 'medium',
    location: '',
    vitals: {
      heart_rate: '',
      blood_pressure: '',
      respiratory_rate: '',
      oxygen_saturation: '',
      temperature: ''
    },
    symptoms: [],
    interventions: [],
    medications_given: [],
    response_team: [],
    outcome: '',
    notes: '',
    start_time: '',
    end_time: ''
  });

  // Convierte pacientes registrados al formato esperado por el componente
  const getFormattedPatients = () => {
    return registeredPatients
      .filter(patient => patient.assigned_doctor === user?.name)
      .map(patient => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`,
        room: patient.room,
      allergies: patient.allergies,
      assigned_doctor: patient.assigned_doctor
    }));
  };

  useEffect(() => {
    if (!hasPermission('emergency_response')) {
      return;
    }
    fetchEmergencies();
  }, [registeredPatients]);

  useEffect(() => {
    filterEmergencies();
  }, [emergencies, searchTerm, filterStatus, filterPriority]);

  const fetchEmergencies = async () => {
    try {
      // Simulated emergency data
      const simulatedEmergencies = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          emergency_type: 'cardiac_arrest',
          description: 'Paro cardíaco súbito durante deambulación',
          priority: 'critical',
          location: 'Pasillo principal cerca de Sala 101',
          vitals: {
            heart_rate: 0,
            blood_pressure: '0/0',
            respiratory_rate: 0,
            oxygen_saturation: 85,
            temperature: 36.8
          },
          symptoms: ['pérdida_conciencia', 'ausencia_pulso', 'apnea'],
          interventions: ['RCP', 'desfibrilación', 'intubación'],
          medications_given: ['Epinefrina 1mg IV', 'Amiodarona 300mg IV'],
          response_team: ['Dr. Rodríguez', 'Enf. García', 'Dr. López'],
          outcome: 'stabilized',
          notes: 'RCP iniciada inmediatamente, respuesta a primera desfibrilación',
          start_time: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          end_time: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
          status: 'resolved',
          duration: 45
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          emergency_type: 'respiratory_distress',
          description: 'Dificultad respiratoria aguda, cianosis',
          priority: 'high',
          location: 'Sala 102',
          vitals: {
            heart_rate: 125,
            blood_pressure: '145/95',
            respiratory_rate: 32,
            oxygen_saturation: 88,
            temperature: 37.5
          },
          symptoms: ['disnea', 'cianosis', 'taquipnea'],
          interventions: ['oxígeno_suplementario', 'nebulización', 'monitorización'],
          medications_given: ['Salbutamol nebulizado', 'Furosemida 40mg IV'],
          response_team: ['Dr. Martínez', 'Enf. Sánchez'],
          outcome: 'improving',
          notes: 'Respuesta positiva a oxígeno y broncodilatadores',
          start_time: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          end_time: '',
          status: 'active',
          duration: 30
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          emergency_type: 'seizure',
          description: 'Crisis convulsiva tónico-clónica generalizada',
          priority: 'high',
          location: 'UCI 1',
          vitals: {
            heart_rate: 145,
            blood_pressure: '165/100',
            respiratory_rate: 8,
            oxygen_saturation: 92,
            temperature: 38.2
          },
          symptoms: ['convulsiones', 'pérdida_conciencia', 'hipertonía'],
          interventions: ['seguridad_vía_aérea', 'oxígeno', 'medicación'],
          medications_given: ['Diazepam 10mg IV', 'Levetiracetam 1g IV'],
          response_team: ['Dr. Sánchez', 'Enf. Pérez', 'Dr. Gómez'],
          outcome: 'controlled',
          notes: 'Crisis controlada con medicación, paciente en recuperación',
          start_time: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
          end_time: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
          status: 'resolved',
          duration: 60
        },
        {
          id: 4,
          patient_name: 'Paciente externo',
          patient_room: 'Urgencias',
          emergency_type: 'trauma',
          description: 'Paciente con trauma múltiple por accidente automovilístico',
          priority: 'critical',
          location: 'Sala de Urgencias',
          vitals: {
            heart_rate: 110,
            blood_pressure: '90/60',
            respiratory_rate: 24,
            oxygen_saturation: 94,
            temperature: 36.5
          },
          symptoms: ['dolor_abdominal', 'fracturas', 'hemorragia_interna'],
          interventions: ['reanimación_volumétrica', 'control_hemorragia', 'estabilización'],
          medications_given: ['Suero fisiológico 1000mL', 'Morfina 5mg IV'],
          response_team: ['Dr. López', 'Enf. Martínez', 'Dr. Rodríguez'],
          outcome: 'critical_stable',
          notes: 'Paciente hemodinámicamente inestable, requiere intervención quirúrgica',
          start_time: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          end_time: '',
          status: 'active',
          duration: 15
        }
      ];

      setEmergencies(simulatedEmergencies);
    } catch (error) {
      showError('Error al cargar emergencias');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      // Simulated patients data
      const simulatedPatients = [
        { id: 1, name: 'Juan Pérez', room: 'Sala 101', allergies: 'Penicilina' },
        { id: 2, name: 'María García', room: 'Sala 102', allergies: 'Ninguna conocida' },
        { id: 3, name: 'Carlos López', room: 'UCI 1', allergies: 'Sulfonamidas' },
        { id: 4, name: 'Ana Martínez', room: 'Sala 103', allergies: 'AINE' },
        { id: 5, name: 'Roberto Díaz', room: 'Sala 104', allergies: 'Ninguna conocida' }
      ];

      setPatients(simulatedPatients);
    } catch (error) {
      showError('Error al cargar pacientes');
    }
  };

  const filterEmergencies = () => {
    let filtered = [...emergencies];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(emergency =>
        emergency.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emergency.emergency_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emergency.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(emergency => emergency.status === filterStatus);
    }

    // Filter by priority
    if (filterPriority !== 'all') {
      filtered = filtered.filter(emergency => emergency.priority === filterPriority);
    }

    setFilteredEmergencies(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newEmergency = {
        id: emergencies.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        emergency_type: formData.emergency_type,
        description: formData.description,
        priority: formData.priority,
        location: formData.location,
        vitals: formData.vitals,
        symptoms: formData.symptoms,
        interventions: [],
        medications_given: [],
        response_team: [user?.name || 'Dr. Sistema'],
        outcome: '',
        notes: formData.notes,
        start_time: formData.start_time || new Date().toISOString(),
        end_time: '',
        status: 'active',
        duration: 0
      };

      setEmergencies(prev => [newEmergency, ...prev]);
      showSuccess(`✓ Emergencia registrada para ${patient?.name || 'Paciente'} - ${formData.emergency_type}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al registrar emergencia');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      emergency_type: '',
      description: '',
      priority: 'medium',
      location: '',
      vitals: {
        heart_rate: '',
        blood_pressure: '',
        respiratory_rate: '',
        oxygen_saturation: '',
        temperature: ''
      },
      symptoms: [],
      interventions: [],
      medications_given: [],
      response_team: [],
      outcome: '',
      notes: '',
      start_time: '',
      end_time: ''
    });
  };

  const updateEmergencyStatus = async (emergencyId, newStatus, outcome = '') => {
    try {
      const emergency = emergencies.find(e => e.id === emergencyId);
      setEmergencies(prev => prev.map(emerg => 
        emerg.id === emergencyId ? { 
          ...emerg, 
          status: newStatus, 
          outcome: outcome || emerg.outcome,
          end_time: newStatus === 'resolved' ? new Date().toISOString() : emerg.end_time
        } : emerg
      ));
      
      const statusMessages = {
        'resolved': `✓ Emergencia resuelta para ${emergency?.patient_name || 'paciente'}`,
        'active': `✓ Emergencia activa para ${emergency?.patient_name || 'paciente'}`,
        'monitored': `✓ ${emergency?.patient_name || 'Paciente'} en monitoreo`
      };
      
      showSuccess(statusMessages[newStatus] || 'Estado actualizado');
    } catch (error) {
      showError('Error al actualizar estado de emergencia');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'monitored': return 'bg-yellow-100 text-yellow-800';
      case 'transferred': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEmergencyTypeColor = (type) => {
    switch (type) {
      case 'cardiac_arrest': return 'bg-red-50 text-red-700';
      case 'respiratory_distress': return 'bg-blue-50 text-blue-700';
      case 'seizure': return 'bg-purple-50 text-purple-700';
      case 'trauma': return 'bg-orange-50 text-orange-700';
      case 'hemorrhage': return 'bg-red-50 text-red-700';
      case 'anaphylaxis': return 'bg-pink-50 text-pink-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const getEmergencyTypeDisplay = (type) => {
    switch (type) {
      case 'cardiac_arrest': return 'Paro Cardíaco';
      case 'respiratory_distress': return 'Dificultad Respiratoria';
      case 'seizure': return 'Crisis Convulsiva';
      case 'trauma': return 'Trauma';
      case 'hemorrhage': return 'Hemorragia';
      case 'anaphylaxis': return 'Anafilaxia';
      default: return type;
    }
  };

  if (!hasPermission('emergency_response')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para respuesta de emergencias</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando emergencias...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Respuesta de Emergencia</h1>
          <p className="text-gray-600">Gestión y coordinación de emergencias médicas</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Emergencia
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmergencies.filter(e => e.status === 'active').length}
              </p>
              <p className="text-sm text-gray-600">Activas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmergencies.filter(e => e.status === 'resolved').length}
              </p>
              <p className="text-sm text-gray-600">Resueltas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmergencies.filter(e => e.priority === 'critical').length}
              </p>
              <p className="text-sm text-gray-600">Críticas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmergencies.filter(e => e.status === 'active')
                  .reduce((sum, e) => sum + (e.duration || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Minutos totales</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar emergencias..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activas</option>
              <option value="resolved">Resueltas</option>
              <option value="monitored">Monitoreadas</option>
              <option value="transferred">Transferidas</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-gray-600" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="input-field"
            >
              <option value="all">Todas las prioridades</option>
              <option value="critical">Críticas</option>
              <option value="high">Altas</option>
              <option value="medium">Medias</option>
              <option value="low">Bajas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Emergency List */}
      <div className="space-y-3">
        {filteredEmergencies.map((emergency) => (
          <div key={emergency.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(emergency.status).split(' ')[0]}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{emergency.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(emergency.status)}`}>
                      {emergency.status === 'active' ? 'Activa' :
                       emergency.status === 'resolved' ? 'Resuelta' :
                       emergency.status === 'monitored' ? 'Monitoreada' : 'Transferida'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(emergency.priority)}`}>
                      {emergency.priority === 'critical' ? 'Crítica' :
                       emergency.priority === 'high' ? 'Alta' :
                       emergency.priority === 'medium' ? 'Media' : 'Baja'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getEmergencyTypeColor(emergency.emergency_type)}`}>
                      {getEmergencyTypeDisplay(emergency.emergency_type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {emergency.patient_room}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {emergency.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(emergency.start_time).toLocaleString('es-ES')}
                    </span>
                    {emergency.duration > 0 && (
                      <span className="flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        {emergency.duration} min
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-800 mt-2">
                    <strong>Descripción:</strong> {emergency.description}
                  </p>
                  
                  {/* Vitals Display */}
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-1">Signos Vitales:</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                        FC: {emergency.vitals.heart_rate} lpm
                      </span>
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        PA: {emergency.vitals.blood_pressure} mmHg
                      </span>
                      <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                        FR: {emergency.vitals.respiratory_rate} rpm
                      </span>
                      <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">
                        SatO2: {emergency.vitals.oxygen_saturation}%
                      </span>
                      <span className="text-xs bg-orange-50 text-orange-700 px-2 py-1 rounded">
                        Temp: {emergency.vitals.temperature}°C
                      </span>
                    </div>
                  </div>

                  {/* Interventions */}
                  {emergency.interventions.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-1">Intervenciones:</p>
                      <div className="flex flex-wrap gap-1">
                        {emergency.interventions.map((intervention, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {intervention}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Medications */}
                  {emergency.medications_given.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-1">Medicamentos:</p>
                      <div className="flex flex-wrap gap-1">
                        {emergency.medications_given.map((medication, index) => (
                          <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {medication}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {emergency.notes && (
                    <p className="text-sm text-gray-600 mt-2">
                      <strong>Notas:</strong> {emergency.notes}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span>Equipo: {emergency.response_team.join(', ')}</span>
                    {emergency.outcome && (
                      <span className="text-green-600">
                        Resultado: {emergency.outcome === 'stabilized' ? 'Estabilizado' :
                               emergency.outcome === 'improving' ? 'Mejorando' :
                               emergency.outcome === 'controlled' ? 'Controlado' : emergency.outcome}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedEmergency(emergency)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Edit className="w-3 h-3" />
                  </button>
                  {emergency.status === 'active' && (
                    <>
                      <button
                        onClick={() => updateEmergencyStatus(emergency.id, 'resolved', 'stabilized')}
                        className="btn-secondary text-xs px-3 py-1"
                      >
                        <CheckCircle className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateEmergencyStatus(emergency.id, 'monitored')}
                        className="btn-secondary text-xs px-3 py-1"
                      >
                        <Heart className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Emergency Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Registrar Nueva Emergencia</h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Paciente *
                    </label>
                    <select
                      value={formData.patient_id}
                      onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar paciente</option>
                      {getFormattedPatients().map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name} - {patient.room} - {patient.assigned_doctor}
                          {patient.allergies && ` (Alergia: ${patient.allergies})`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Emergencia *
                    </label>
                    <select
                      value={formData.emergency_type}
                      onChange={(e) => setFormData({...formData, emergency_type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar tipo</option>
                      <option value="cardiac_arrest">Paro Cardíaco</option>
                      <option value="respiratory_distress">Dificultad Respiratoria</option>
                      <option value="seizure">Crisis Convulsiva</option>
                      <option value="trauma">Trauma</option>
                      <option value="hemorrhage">Hemorragia</option>
                      <option value="anaphylaxis">Anafilaxia</option>
                      <option value="stroke">Accidente Cerebrovascular</option>
                      <option value="other">Otra</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prioridad *
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="critical">Crítica</option>
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ubicación *
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Sala 101, Pasillo principal, Urgencias"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="input-field"
                      rows={3}
                      placeholder="Descripción detallada de la emergencia"
                      required
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Signos Vitales</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        FC (lpm)
                      </label>
                      <input
                        type="number"
                        value={formData.vitals.heart_rate}
                        onChange={(e) => setFormData({...formData, vitals: {...formData.vitals, heart_rate: e.target.value}})}
                        className="input-field"
                        placeholder="80"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        PA (mmHg)
                      </label>
                      <input
                        type="text"
                        value={formData.vitals.blood_pressure}
                        onChange={(e) => setFormData({...formData, vitals: {...formData.vitals, blood_pressure: e.target.value}})}
                        className="input-field"
                        placeholder="120/80"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        FR (rpm)
                      </label>
                      <input
                        type="number"
                        value={formData.vitals.respiratory_rate}
                        onChange={(e) => setFormData({...formData, vitals: {...formData.vitals, respiratory_rate: e.target.value}})}
                        className="input-field"
                        placeholder="16"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        SatO2 (%)
                      </label>
                      <input
                        type="number"
                        value={formData.vitals.oxygen_saturation}
                        onChange={(e) => setFormData({...formData, vitals: {...formData.vitals, oxygen_saturation: e.target.value}})}
                        className="input-field"
                        placeholder="98"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Temp (°C)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.vitals.temperature}
                        onChange={(e) => setFormData({...formData, vitals: {...formData.vitals, temperature: e.target.value}})}
                        className="input-field"
                        placeholder="36.5"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas Adicionales
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Información adicional relevante"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Registrar Emergencia
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          type={notification.type}
          message={notification.message}
          duration={notification.duration}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
};

export default EmergencyResponse;
