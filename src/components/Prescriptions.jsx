import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import {
  Pill,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  FileText,
  Calendar,
  Clock,
  Users,
  Download,
  Printer,
  AlertTriangle,
  CheckCircle,
  Eye,
  Copy
} from 'lucide-react';
import Notification from './Notification';

const Prescriptions = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  const { patients: registeredPatients } = usePatients();
  
  const [prescriptions, setPrescriptions] = useState([]);
  const [medications, setMedications] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    medications: [],
    diagnosis: '',
    instructions: '',
    duration: '',
    notes: '',
    urgency: 'normal'
  });

  useEffect(() => {
    if (!hasPermission('prescribe_medications')) {
      return;
    }
    fetchPrescriptions();
    fetchMedications();
  }, [registeredPatients]);

  useEffect(() => {
    filterPrescriptions();
  }, [prescriptions, searchTerm, filterStatus, filterDate]);

  const fetchPrescriptions = async () => {
    try {
      // Simulated prescriptions data
      const simulatedPrescriptions = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          diagnosis: 'Hipertensión arterial esencial',
          medications: [
            { name: 'Enalapril 10mg', dosage: '1 tableta', frequency: 'cada 12 horas', duration: '30 días' },
            { name: 'Hidroclorotiazida 25mg', dosage: '1 tableta', frequency: 'cada 24 horas', duration: '30 días' }
          ],
          instructions: 'Tomar con alimentos, controlar presión arterial semanalmente',
          duration: '30 días',
          notes: 'Evitar consumo excesivo de sal',
          urgency: 'normal',
          status: 'active',
          prescription_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          prescribed_by: user?.name || 'Dr. Sistema',
          refills: 0
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          diagnosis: 'Infección del tracto urinario',
          medications: [
            { name: 'Nitrofurantoína 100mg', dosage: '1 cápsula', frequency: 'cada 6 horas', duration: '7 días' },
            { name: 'Paracetamol 500mg', dosage: '1 tableta', frequency: 'cada 8 horas si hay dolor', duration: '3 días' }
          ],
          instructions: 'Tomar abundante agua, completar tratamiento antibiótico',
          duration: '7 días',
          notes: 'Consultar si no hay mejoría en 48 horas',
          urgency: 'normal',
          status: 'active',
          prescription_date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
          valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          prescribed_by: user?.name || 'Dr. Sistema',
          refills: 0
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          diagnosis: 'Diabetes Mellitus tipo 2 descontrolada',
          medications: [
            { name: 'Insulina NPH', dosage: '10 UI', frequency: 'cada 12 horas', duration: 'continuo' },
            { name: 'Metformina 850mg', dosage: '1 tableta', frequency: 'cada 12 horas', duration: 'continuo' }
          ],
          instructions: 'Monitorear glucemia capilar 4 veces al día',
          duration: 'continuo',
          notes: 'Ajustar dosis según niveles de glucemia',
          urgency: 'urgent',
          status: 'active',
          prescription_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          valid_until: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          prescribed_by: user?.name || 'Dr. Sistema',
          refills: 3
        },
        {
          id: 4,
          patient_name: 'Ana Martínez',
          patient_room: 'Sala 103',
          diagnosis: 'Dolor post-operatorio',
          medications: [
            { name: 'Tramadol 50mg', dosage: '1 tableta', frequency: 'cada 6 horas si hay dolor', duration: '5 días' },
            { name: 'Ibuprofeno 400mg', dosage: '1 tableta', frequency: 'cada 8 horas si hay dolor', duration: '3 días' }
          ],
          instructions: 'Alternar analgésicos, no conducir mientras toma medicación',
          duration: '5 días',
          notes: 'Reportar efectos secundarios gastrointestinales',
          urgency: 'normal',
          status: 'completed',
          prescription_date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
          valid_until: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          prescribed_by: user?.name || 'Dr. Sistema',
          refills: 0
        }
      ];

      setPrescriptions(simulatedPrescriptions);
    } catch (error) {
      showError('Error al cargar recetas médicas');
    } finally {
      setLoading(false);
    }
  };

  // Convierte pacientes registrados al formato esperado por el componente
  const getFormattedPatients = () => {
    return registeredPatients
      .filter(patient => patient.assigned_doctor === user?.name)
      .map(patient => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`,
        room: patient.room,
        allergies: patient.allergies,
        assigned_doctor: patient.assigned_doctor,
        triage_level: patient.triage_level
      }));
  };

  const fetchMedications = async () => {
    try {
      // Simulated medications data
      const simulatedMedications = [
        { id: 1, name: 'Paracetamol 500mg', type: 'analgesic', form: 'tablet', stock: 150 },
        { id: 2, name: 'Ibuprofeno 400mg', type: 'anti-inflammatory', form: 'tablet', stock: 89 },
        { id: 3, name: 'Enalapril 10mg', type: 'antihypertensive', form: 'tablet', stock: 67 },
        { id: 4, name: 'Metformina 850mg', type: 'antidiabetic', form: 'tablet', stock: 45 },
        { id: 5, name: 'Insulina NPH', type: 'antidiabetic', form: 'injectable', stock: 23 },
        { id: 6, name: 'Amoxicilina 500mg', type: 'antibiotic', form: 'capsule', stock: 34 },
        { id: 7, name: 'Nitrofurantoína 100mg', type: 'antibiotic', form: 'capsule', stock: 56 },
        { id: 8, name: 'Tramadol 50mg', type: 'analgesic', form: 'tablet', stock: 28 }
      ];

      setMedications(simulatedMedications);
    } catch (error) {
      showError('Error al cargar medicamentos');
    }
  };

  const filterPrescriptions = () => {
    let filtered = [...prescriptions];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(prescription =>
        prescription.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.medications.some(med => med.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(prescription => prescription.status === filterStatus);
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(prescription => prescription.prescription_date.split('T')[0] === today);
        break;
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(prescription => prescription.prescription_date >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(prescription => prescription.prescription_date >= monthAgo);
        break;
    }

    setFilteredPrescriptions(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formattedPatients = getFormattedPatients();
      const patient = formattedPatients.find(p => p.id == formData.patient_id);
      const newPrescription = {
        id: prescriptions.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        diagnosis: formData.diagnosis,
        medications: formData.medications,
        instructions: formData.instructions,
        duration: formData.duration,
        notes: formData.notes,
        urgency: formData.urgency,
        status: 'active',
        prescription_date: new Date().toISOString(),
        valid_until: new Date(Date.now() + (formData.duration === 'continuo' ? 365 : parseInt(formData.duration)) * 24 * 60 * 60 * 1000).toISOString(),
        prescribed_by: user?.name || 'Dr. Sistema',
        refills: 0
      };

      setPrescriptions(prev => [newPrescription, ...prev]);
      showSuccess(`✓ Receta creada para ${patient?.name || 'Paciente'} - ${formData.diagnosis}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al crear receta médica');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      medications: [],
      diagnosis: '',
      instructions: '',
      duration: '',
      notes: '',
      urgency: 'normal'
    });
  };

  const addMedication = () => {
    setFormData(prev => ({
      ...prev,
      medications: [...prev.medications, {
        name: '',
        dosage: '',
        frequency: '',
        duration: ''
      }]
    }));
  };

  const updateMedication = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.map((med, i) => 
        i === index ? { ...med, [field]: value } : med
      )
    }));
  };

  const removeMedication = (index) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'normal': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMedicationTypeColor = (type) => {
    switch (type) {
      case 'analgesic': return 'bg-purple-50 text-purple-700';
      case 'antibiotic': return 'bg-blue-50 text-blue-700';
      case 'antihypertensive': return 'bg-green-50 text-green-700';
      case 'antidiabetic': return 'bg-orange-50 text-orange-700';
      case 'anti-inflammatory': return 'bg-red-50 text-red-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  if (!hasPermission('prescribe_medications')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Pill className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para prescribir medicamentos</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando recetas médicas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recetas Médicas</h1>
          <p className="text-gray-600">Gestión y prescripción de medicamentos</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Receta
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Pill className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPrescriptions.filter(p => p.status === 'active').length}
              </p>
              <p className="text-sm text-gray-600">Recetas Activas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPrescriptions.filter(p => p.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">Completadas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPrescriptions.filter(p => p.urgency === 'urgent').length}
              </p>
              <p className="text-sm text-gray-600">Urgentes</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredPrescriptions.filter(p => new Date(p.valid_until) < new Date()).length}
              </p>
              <p className="text-sm text-gray-600">Expiradas</p>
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
              placeholder="Buscar recetas..."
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
              <option value="completed">Completadas</option>
              <option value="expired">Expiradas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-600" />
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="input-field"
            >
              <option value="today">Hoy</option>
              <option value="week">Última semana</option>
              <option value="month">Último mes</option>
              <option value="all">Todas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-3">
        {filteredPrescriptions.map((prescription) => (
          <div key={prescription.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(prescription.status).split(' ')[0]}`}>
                  <Pill className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{prescription.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(prescription.status)}`}>
                      {prescription.status === 'active' ? 'Activa' :
                       prescription.status === 'completed' ? 'Completada' :
                       prescription.status === 'expired' ? 'Expirada' : 'Cancelada'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getUrgencyColor(prescription.urgency)}`}>
                      {prescription.urgency === 'urgent' ? 'Urgente' :
                       prescription.urgency === 'high' ? 'Alta' :
                       prescription.urgency === 'normal' ? 'Normal' : 'Baja'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {prescription.patient_room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(prescription.prescription_date).toLocaleDateString('es-ES')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Válida hasta: {new Date(prescription.valid_until).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 mt-2">
                    <strong>Diagnóstico:</strong> {prescription.diagnosis}
                  </p>
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-1">Medicamentos:</p>
                    <div className="flex flex-wrap gap-2">
                      {prescription.medications.map((med, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {med.name} - {med.dosage} - {med.frequency}
                        </span>
                      ))}
                    </div>
                  </div>
                  {prescription.instructions && (
                    <p className="text-sm text-gray-600 mt-2">
                      <strong>Instrucciones:</strong> {prescription.instructions}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span>Por: {prescription.prescribed_by}</span>
                    {prescription.refills > 0 && (
                      <span>Refills: {prescription.refills}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedPrescription(prescription)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Edit className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Copy className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Download className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Printer className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Prescription Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nueva Receta Médica</h2>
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
                          {patient.triage_level && ` (${patient.triage_level})`}
                        </option>
                      ))}
                    </select>
                    {formData.patient_id && (
                      <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                        <span className="text-blue-800 font-medium">
                          Paciente seleccionado: {getFormattedPatients().find(p => p.id == formData.patient_id)?.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Diagnóstico *
                    </label>
                    <input
                      type="text"
                      value={formData.diagnosis}
                      onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                      className="input-field"
                      placeholder="Diagnóstico principal"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duración del Tratamiento *
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="input-field"
                      placeholder="Ej: 7 días, 30 días, continuo"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Urgencia
                    </label>
                    <select
                      value={formData.urgency}
                      onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                      className="input-field"
                    >
                      <option value="normal">Normal</option>
                      <option value="low">Baja</option>
                      <option value="high">Alta</option>
                      <option value="urgent">Urgente</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Medicamentos *
                    </label>
                    <button
                      type="button"
                      onClick={addMedication}
                      className="btn-secondary text-sm px-3 py-1"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Agregar Medicamento
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {formData.medications.map((medication, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                          <select
                            value={medication.name}
                            onChange={(e) => updateMedication(index, 'name', e.target.value)}
                            className="input-field text-sm"
                            required
                          >
                            <option value="">Seleccionar medicamento</option>
                            {medications.map((med) => (
                              <option key={med.id} value={med.name}>
                                {med.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={medication.dosage}
                            onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                            className="input-field text-sm"
                            placeholder="Dosis"
                            required
                          />
                          <input
                            type="text"
                            value={medication.frequency}
                            onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                            className="input-field text-sm"
                            placeholder="Frecuencia"
                            required
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={medication.duration}
                              onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                              className="input-field text-sm"
                              placeholder="Duración"
                            />
                            <button
                              type="button"
                              onClick={() => removeMedication(index)}
                              className="btn-secondary text-sm px-2 py-1 text-red-600"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instrucciones para el Paciente
                  </label>
                  <textarea
                    value={formData.instructions}
                    onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Instrucciones claras para el paciente sobre cómo tomar los medicamentos"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas Adicionales
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="input-field"
                    rows={2}
                    placeholder="Notas adicionales sobre efectos secundarios, interacciones, etc."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Crear Receta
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

export default Prescriptions;
