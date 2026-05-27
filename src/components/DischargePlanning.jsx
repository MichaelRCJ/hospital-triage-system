import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  Home,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  FileText,
  Calendar,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  Eye,
  Download,
  Printer
} from 'lucide-react';
import Notification from './Notification';

const DischargePlanning = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  
  const [dischargePlans, setDischargePlans] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filteredPlans, setFilteredPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    discharge_date: '',
    discharge_time: '',
    destination: 'home',
    transportation: 'family',
    caregiver_name: '',
    caregiver_phone: '',
    caregiver_relationship: '',
    home_address: '',
    medications: '',
    follow_up_appointments: '',
    special_instructions: '',
    equipment_needed: '',
    dietary_restrictions: '',
    activity_restrictions: '',
    wound_care_instructions: '',
    emergency_contacts: '',
    education_provided: false,
    education_topics: [],
    patient_condition: 'stable'
  });

  useEffect(() => {
    if (!hasPermission('discharge_planning')) {
      return;
    }
    fetchDischargePlans();
    fetchPatients();
  }, []);

  useEffect(() => {
    filterPlans();
  }, [dischargePlans, searchTerm, filterStatus]);

  const fetchDischargePlans = async () => {
    try {
      // Simulated discharge planning data
      const simulatedPlans = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          discharge_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          discharge_time: '10:00',
          destination: 'home',
          transportation: 'family',
          caregiver_name: 'María Pérez (Hija)',
          caregiver_phone: '+1234567890',
          caregiver_relationship: 'Hija',
          home_address: 'Calle Principal #123, Ciudad',
          medications: 'Paracetamol 500mg cada 8 horas por 5 días',
          follow_up_appointments: 'Consulta con médico de cabecera en 7 días',
          special_instructions: 'Reposo relativo, evitar levantar objetos pesados',
          equipment_needed: 'Ninguno',
          dietary_restrictions: 'Dieta blanda por 3 días',
          activity_restrictions: 'Sin actividad física intensa por 1 semana',
          wound_care_instructions: 'Mantener sitio quirúrgico limpio y seco',
          emergency_contacts: 'Hija: +1234567890, Hermano: +1234567891',
          education_provided: true,
          education_topics: ['cuidado_herida', 'medicamentos', 'actividad'],
          patient_condition: 'stable',
          status: 'planned',
          created_by: user?.name || 'Enf. Sistema',
          created_date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          discharge_date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
          discharge_time: '14:00',
          destination: 'rehabilitation',
          transportation: 'ambulance',
          caregiver_name: 'Carlos García (Esposo)',
          caregiver_phone: '+1234567891',
          caregiver_relationship: 'Esposo',
          home_address: 'Calle Secundaria #456, Ciudad',
          medications: 'Warfarina 5mg diario, Furosemida 40mg cada 12 horas',
          follow_up_appointments: 'Centro de rehabilitación en 2 días',
          special_instructions: 'Monitoreo INR semanal, control de líquidos',
          equipment_needed: 'Andador, bastón',
          dietary_restrictions: 'Bajo en sodio, restricción de líquidos',
          activity_restrictions: 'Fisioterapia supervisada',
          wound_care_instructions: 'Cuidado de úlcera por presión',
          emergency_contacts: 'Esposo: +1234567891, Hijo: +1234567892',
          education_provided: true,
          education_topics: ['medicamentos', 'dieta', 'movilidad'],
          patient_condition: 'improving',
          status: 'planned',
          created_by: user?.name || 'Enf. Sistema',
          created_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          discharge_date: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString().split('T')[0],
          discharge_time: '11:00',
          destination: 'long_term_care',
          transportation: 'medical_transport',
          caregiver_name: 'Ana López (Hermana)',
          caregiver_phone: '+1234567892',
          caregiver_relationship: 'Hermana',
          home_address: 'Avenida Tercera #789, Ciudad',
          medications: 'Insulina NPH, Enalapril 10mg diario',
          follow_up_appointments: 'Facilitad de cuidado a largo plazo',
          special_instructions: 'Monitoreo glucemia capilar cada 6 horas',
          equipment_needed: 'Silla de ruedas, cama hospitalaria',
          dietary_restrictions: 'Diabética, control de carbohidratos',
          activity_restrictions: 'Movilidad asistida',
          wound_care_instructions: 'Cuidado de sitio de drenaje',
          emergency_contacts: 'Hermana: +1234567892, Sobrino: +1234567893',
          education_provided: false,
          education_topics: [],
          patient_condition: 'critical',
          status: 'pending',
          created_by: user?.name || 'Enf. Sistema',
          created_date: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
        },
        {
          id: 4,
          patient_name: 'Ana Martínez',
          patient_room: 'Sala 103',
          discharge_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          discharge_time: '16:00',
          destination: 'home',
          transportation: 'family',
          caregiver_name: 'Roberto Martínez (Esposo)',
          caregiver_phone: '+1234567893',
          caregiver_relationship: 'Esposo',
          home_address: 'Calle Cuarta #101, Ciudad',
          medications: 'Ibuprofeno 400mg cada 8 horas por 3 días',
          follow_up_appointments: 'Control post-operatorio en 5 días',
          special_instructions: 'Ejercicios de respiración profunda',
          equipment_needed: 'Ninguno',
          dietary_restrictions: 'Sin restricciones',
          activity_restrictions: 'Caminatas cortas frecuentes',
          wound_care_instructions: 'Cuidado de herida quirúrgica',
          emergency_contacts: 'Esposo: +1234567893, Hija: +1234567894',
          education_provided: true,
          education_topics: ['cuidado_herida', 'ejercicios'],
          patient_condition: 'stable',
          status: 'completed',
          created_by: user?.name || 'Enf. Sistema',
          created_date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
        }
      ];

      setDischargePlans(simulatedPlans);
    } catch (error) {
      showError('Error al cargar planes de alta');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      // Simulated patients data
      const simulatedPatients = [
        { id: 1, name: 'Juan Pérez', room: 'Sala 101', condition: 'stable' },
        { id: 2, name: 'María García', room: 'Sala 102', condition: 'improving' },
        { id: 3, name: 'Carlos López', room: 'UCI 1', condition: 'critical' },
        { id: 4, name: 'Ana Martínez', room: 'Sala 103', condition: 'stable' },
        { id: 5, name: 'Roberto Díaz', room: 'Sala 104', condition: 'improving' }
      ];

      setPatients(simulatedPatients);
    } catch (error) {
      showError('Error al cargar pacientes');
    }
  };

  const filterPlans = () => {
    let filtered = [...dischargePlans];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(plan =>
        plan.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.caregiver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.destination.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(plan => plan.status === filterStatus);
    }

    setFilteredPlans(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newPlan = {
        id: dischargePlans.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        discharge_date: formData.discharge_date,
        discharge_time: formData.discharge_time,
        destination: formData.destination,
        transportation: formData.transportation,
        caregiver_name: formData.caregiver_name,
        caregiver_phone: formData.caregiver_phone,
        caregiver_relationship: formData.caregiver_relationship,
        home_address: formData.home_address,
        medications: formData.medications,
        follow_up_appointments: formData.follow_up_appointments,
        special_instructions: formData.special_instructions,
        equipment_needed: formData.equipment_needed,
        dietary_restrictions: formData.dietary_restrictions,
        activity_restrictions: formData.activity_restrictions,
        wound_care_instructions: formData.wound_care_instructions,
        emergency_contacts: formData.emergency_contacts,
        education_provided: formData.education_provided,
        education_topics: formData.education_topics,
        patient_condition: formData.patient_condition,
        status: 'planned',
        created_by: user?.name || 'Enf. Sistema',
        created_date: new Date().toISOString()
      };

      setDischargePlans(prev => [newPlan, ...prev]);
      showSuccess(`✓ Plan de alta creado para ${patient?.name || 'Paciente'}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al crear plan de alta');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      discharge_date: '',
      discharge_time: '',
      destination: 'home',
      transportation: 'family',
      caregiver_name: '',
      caregiver_phone: '',
      caregiver_relationship: '',
      home_address: '',
      medications: '',
      follow_up_appointments: '',
      special_instructions: '',
      equipment_needed: '',
      dietary_restrictions: '',
      activity_restrictions: '',
      wound_care_instructions: '',
      emergency_contacts: '',
      education_provided: false,
      education_topics: [],
      patient_condition: 'stable'
    });
  };

  const updatePlanStatus = async (planId, newStatus) => {
    try {
      setDischargePlans(prev => prev.map(plan => 
        plan.id === planId ? { ...plan, status: newStatus } : plan
      ));
      
      const statusMessages = {
        'completed': 'Alta completada exitosamente',
        'cancelled': 'Plan de alta cancelado',
        'planned': 'Plan de alta programado'
      };
      
      showSuccess(statusMessages[newStatus] || 'Estado actualizado');
    } catch (error) {
      showError('Error al actualizar estado del plan');
    }
  };

  const deletePlan = async (planId) => {
    try {
      setDischargePlans(prev => prev.filter(plan => plan.id !== planId));
      showSuccess('Plan de alta eliminado exitosamente');
    } catch (error) {
      showError('Error al eliminar plan de alta');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'planned': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDestinationColor = (destination) => {
    switch (destination) {
      case 'home': return 'bg-green-50 text-green-700';
      case 'rehabilitation': return 'bg-blue-50 text-blue-700';
      case 'long_term_care': return 'bg-purple-50 text-purple-700';
      case 'another_facility': return 'bg-orange-50 text-orange-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'stable': return 'text-green-600';
      case 'improving': return 'text-blue-600';
      case 'critical': return 'text-red-600';
      case 'declining': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (!hasPermission('discharge_planning')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para planificación de altas</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando planes de alta...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planificación de Alta</h1>
          <p className="text-gray-600">Coordinación y planificación del alta hospitalaria</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Plan
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPlans.filter(p => p.status === 'planned').length}
              </p>
              <p className="text-sm text-gray-600">Planificados</p>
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
                {filteredPlans.filter(p => p.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">Completados</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPlans.filter(p => p.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-600">Pendientes</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPlans.filter(p => p.destination === 'home').length}
              </p>
              <p className="text-sm text-gray-600">Alta a domicilio</p>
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
              placeholder="Buscar planes de alta..."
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
              <option value="planned">Planificados</option>
              <option value="pending">Pendientes</option>
              <option value="completed">Completados</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>
        </div>
      </div>

      {/* Discharge Plans List */}
      <div className="space-y-3">
        {filteredPlans.map((plan) => (
          <div key={plan.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(plan.status).split(' ')[0]}`}>
                  <Home className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{plan.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(plan.status)}`}>
                      {plan.status === 'planned' ? 'Planificado' :
                       plan.status === 'pending' ? 'Pendiente' :
                       plan.status === 'completed' ? 'Completado' : 'Cancelado'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getDestinationColor(plan.destination)}`}>
                      {plan.destination === 'home' ? 'Domicilio' :
                       plan.destination === 'rehabilitation' ? 'Rehabilitación' :
                       plan.destination === 'long_term_care' ? 'Cuidado a largo plazo' : 'Otra facility'}
                    </span>
                    <span className={`font-medium text-sm ${getConditionColor(plan.patient_condition)}`}>
                      Condición: {plan.patient_condition === 'stable' ? 'Estable' :
                               plan.patient_condition === 'improving' ? 'Mejorando' :
                               plan.patient_condition === 'critical' ? 'Crítico' : 'Declinando'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {plan.patient_room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(plan.discharge_date).toLocaleDateString('es-ES')} {plan.discharge_time}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {plan.caregiver_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {plan.caregiver_phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {plan.destination}
                    </span>
                    {plan.equipment_needed && plan.equipment_needed !== 'Ninguno' && (
                      <span className="text-orange-600">
                        Equipo: {plan.equipment_needed}
                      </span>
                    )}
                  </div>
                  {plan.medications && (
                    <p className="text-sm text-gray-600 mt-2">
                      <strong>Medicamentos:</strong> {plan.medications}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span>Creado: {new Date(plan.created_date).toLocaleString('es-ES')}</span>
                    <span>Por: {plan.created_by}</span>
                    {plan.education_provided && (
                      <span className="text-green-600">
                        <CheckCircle className="w-3 h-3 inline mr-1" />
                        Educación proporcionada
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Download className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Printer className="w-3 h-3" />
                  </button>
                  {plan.status === 'planned' && (
                    <>
                      <button
                        onClick={() => updatePlanStatus(plan.id, 'completed')}
                        className="btn-secondary text-xs px-3 py-1"
                      >
                        Completar
                      </button>
                      <button
                        onClick={() => updatePlanStatus(plan.id, 'cancelled')}
                        className="btn-secondary text-xs px-3 py-1 text-red-600"
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deletePlan(plan.id)}
                    className="btn-secondary text-xs px-3 py-1 text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Discharge Plan Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nuevo Plan de Alta</h2>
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
                      {patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name} - {patient.room}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Condición del Paciente *
                    </label>
                    <select
                      value={formData.patient_condition}
                      onChange={(e) => setFormData({...formData, patient_condition: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="stable">Estable</option>
                      <option value="improving">Mejorando</option>
                      <option value="critical">Crítico</option>
                      <option value="declining">Declinando</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de Alta *
                    </label>
                    <input
                      type="date"
                      value={formData.discharge_date}
                      onChange={(e) => setFormData({...formData, discharge_date: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hora de Alta *
                    </label>
                    <input
                      type="time"
                      value={formData.discharge_time}
                      onChange={(e) => setFormData({...formData, discharge_time: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Destino del Alta *
                    </label>
                    <select
                      value={formData.destination}
                      onChange={(e) => setFormData({...formData, destination: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="home">Domicilio</option>
                      <option value="rehabilitation">Centro de Rehabilitación</option>
                      <option value="long_term_care">Cuidado a Largo Plazo</option>
                      <option value="another_facility">Otra Institución</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transporte *
                    </label>
                    <select
                      value={formData.transportation}
                      onChange={(e) => setFormData({...formData, transportation: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="family">Familiar</option>
                      <option value="ambulance">Ambulancia</option>
                      <option value="medical_transport">Transporte Médico</option>
                      <option value="taxi">Taxi</option>
                      <option value="public_transport">Transporte Público</option>
                    </select>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Cuidador</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre del Cuidador *
                      </label>
                      <input
                        type="text"
                        value={formData.caregiver_name}
                        onChange={(e) => setFormData({...formData, caregiver_name: e.target.value})}
                        className="input-field"
                        placeholder="Nombre completo del cuidador"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Teléfono del Cuidador *
                      </label>
                      <input
                        type="tel"
                        value={formData.caregiver_phone}
                        onChange={(e) => setFormData({...formData, caregiver_phone: e.target.value})}
                        className="input-field"
                        placeholder="+1234567890"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Relación con el Paciente *
                      </label>
                      <input
                        type="text"
                        value={formData.caregiver_relationship}
                        onChange={(e) => setFormData({...formData, caregiver_relationship: e.target.value})}
                        className="input-field"
                        placeholder="Ej: Esposo, Hija, Hermano"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Dirección del Domicilio *
                      </label>
                      <input
                        type="text"
                        value={formData.home_address}
                        onChange={(e) => setFormData({...formData, home_address: e.target.value})}
                        className="input-field"
                        placeholder="Dirección completa"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Instrucciones Médicas</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Medicamentos al Alta *
                      </label>
                      <textarea
                        value={formData.medications}
                        onChange={(e) => setFormData({...formData, medications: e.target.value})}
                        className="input-field"
                        rows={2}
                        placeholder="Lista de medicamentos con dosis y frecuencia"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Citas de Seguimiento
                      </label>
                      <textarea
                        value={formData.follow_up_appointments}
                        onChange={(e) => setFormData({...formData, follow_up_appointments: e.target.value})}
                        className="input-field"
                        rows={2}
                        placeholder="Próximas citas médicas"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Instrucciones Especiales
                      </label>
                      <textarea
                        value={formData.special_instructions}
                        onChange={(e) => setFormData({...formData, special_instructions: e.target.value})}
                        className="input-field"
                        rows={2}
                        placeholder="Instrucciones especiales para el cuidado en casa"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Equipo Necesario
                        </label>
                        <input
                          type="text"
                          value={formData.equipment_needed}
                          onChange={(e) => setFormData({...formData, equipment_needed: e.target.value})}
                          className="input-field"
                          placeholder="Ej: Andador, silla de ruedas"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contactos de Emergencia
                        </label>
                        <input
                          type="text"
                          value={formData.emergency_contacts}
                          onChange={(e) => setFormData({...formData, emergency_contacts: e.target.value})}
                          className="input-field"
                          placeholder="Nombres y teléfonos de emergencia"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Crear Plan de Alta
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

export default DischargePlanning;
