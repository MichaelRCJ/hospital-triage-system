import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import axios from 'axios';
import {
  Pill,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  FileText
} from 'lucide-react';

const MedicationAdministration = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { patients } = usePatients();
  const [medications, setMedications] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [formData, setFormData] = useState({
    patient_id: '',
    medication_name: '',
    dosage: '',
    route: 'oral',
    frequency: '',
    start_time: '',
    notes: ''
  });

  useEffect(() => {
    if (!hasPermission('administer_medications')) {
      return;
    }
    fetchMedicationData();
  }, [patients]);

  const fetchMedicationData = async () => {
    try {
      // Use patients from usePatients hook
      setPatients(patients);

      // Simulate medication schedules
      const simulatedSchedules = [
        {
          id: 1,
          patient_name: 'Juan Pérez',
          medication: 'Paracetamol 500mg',
          dosage: '1 tableta',
          route: 'Oral',
          frequency: 'Cada 8 horas',
          next_dose: '14:00',
          status: 'pending',
          administered_by: '',
          notes: 'Para dolor leve'
        },
        {
          id: 2,
          patient_name: 'María García',
          medication: 'Amoxicilina 500mg',
          dosage: '1 cápsula',
          route: 'Oral',
          frequency: 'Cada 12 horas',
          next_dose: '15:30',
          status: 'pending',
          administered_by: '',
          notes: 'Infección bacteriana'
        },
        {
          id: 3,
          patient_name: 'Carlos López',
          medication: 'Insulina NPH',
          dosage: '10 UI',
          route: 'Subcutánea',
          frequency: 'Cada 12 horas',
          next_dose: '08:00',
          status: 'administered',
          administered_by: user?.name || 'Enfermero',
          notes: 'Diabetes tipo 2'
        },
        {
          id: 4,
          patient_name: 'Ana Martínez',
          medication: 'Omeprazol 20mg',
          dosage: '1 cápsula',
          route: 'Oral',
          frequency: 'Cada 24 horas',
          next_dose: '20:00',
          status: 'pending',
          administered_by: '',
          notes: 'Protectores gástricos'
        }
      ];

      setSchedules(simulatedSchedules);

      // Simulate medications inventory
      const simulatedMedications = [
        { id: 1, name: 'Paracetamol 500mg', stock: 150, unit: 'tabletas', low_stock: false },
        { id: 2, name: 'Amoxicilina 500mg', stock: 45, unit: 'cápsulas', low_stock: true },
        { id: 3, name: 'Insulina NPH', stock: 8, unit: 'frascos', low_stock: false },
        { id: 4, name: 'Omeprazol 20mg', stock: 89, unit: 'cápsulas', low_stock: false },
        { id: 5, name: 'Ibuprofeno 400mg', stock: 23, unit: 'tabletas', low_stock: true }
      ];

      setMedications(simulatedMedications);

    } catch (error) {
      console.error('Error fetching medication data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminister = async (scheduleId) => {
    try {
      // Update schedule status
      const updatedSchedules = schedules.map(schedule => 
        schedule.id === scheduleId 
          ? { ...schedule, status: 'administered', administered_by: user?.name || 'Enfermero' }
          : schedule
      );
      setSchedules(updatedSchedules);

      // Get medication info for personalized message
      const medication = schedules.find(s => s.id === scheduleId);
      showSuccess(`✓ ${medication.medication} administrado a ${medication.patient_name}`);
    } catch (error) {
      console.error('Error administering medication:', error);
      showError('Error al administrar medicamento');
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newSchedule = {
        id: schedules.length + 1,
        patient_name: `${patient?.first_name} ${patient?.last_name}`,
        medication: formData.medication_name,
        dosage: formData.dosage,
        route: formData.route.charAt(0).toUpperCase() + formData.route.slice(1),
        frequency: formData.frequency,
        next_dose: formData.start_time,
        status: 'pending',
        administered_by: '',
        notes: formData.notes
      };

      setSchedules([...schedules, newSchedule]);
      setShowAdminForm(false);
      setFormData({
        patient_id: '',
        medication_name: '',
        dosage: '',
        route: 'oral',
        frequency: '',
        start_time: '',
        notes: ''
      });

      showSuccess(`✓ Horario agregado: ${newSchedule.medication} para ${newSchedule.patient_name}`);
    } catch (error) {
      console.error('Error adding schedule:', error);
      showError('Error al agregar horario');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'administered': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredSchedules = schedules.filter(schedule => {
    const matchesSearch = schedule.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         schedule.medication.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || schedule.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (!hasPermission('administer_medications')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Pill className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para administrar medicamentos</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando medicamentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administración de Medicamentos</h1>
          <p className="text-gray-600">Gestión de horarios y administración de medicamentos</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAdminForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Agregar Horario
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar paciente o medicamento..."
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
              <option value="all">Todos</option>
              <option value="pending">Pendientes</option>
              <option value="administered">Administrados</option>
              <option value="overdue">Atrasados</option>
            </select>
          </div>
        </div>
      </div>

      {/* Medication Inventory */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventario de Medicamentos</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {medications.map((med) => (
            <div key={med.id} className={`p-3 rounded-lg border ${
              med.low_stock ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <Pill className="w-5 h-5 text-blue-600" />
                {med.low_stock && <AlertTriangle className="w-4 h-4 text-red-600" />}
              </div>
              <p className="font-medium text-gray-900 text-sm">{med.name}</p>
              <p className={`text-sm font-semibold ${
                med.low_stock ? 'text-red-700' : 'text-green-700'
              }`}>
                {med.stock} {med.unit}
              </p>
              {med.low_stock && (
                <p className="text-xs text-red-600 mt-1">Stock bajo</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Medication Schedules */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Horarios de Medicación</h3>
        <div className="space-y-3">
          {filteredSchedules.map((schedule) => (
            <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Pill className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-medium text-gray-900">{schedule.patient_name}</p>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(schedule.status)}`}>
                      {schedule.status === 'administered' ? 'Administrado' :
                       schedule.status === 'pending' ? 'Pendiente' : 'Atrasado'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{schedule.medication} - {schedule.dosage}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {schedule.next_dose}
                    </span>
                    <span>{schedule.route}</span>
                    <span>{schedule.frequency}</span>
                  </div>
                  {schedule.notes && (
                    <p className="text-xs text-gray-500 mt-1">Nota: {schedule.notes}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {schedule.status === 'pending' && (
                  <button
                    onClick={() => handleAdminister(schedule.id)}
                    className="btn-primary text-sm px-3 py-1 flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    Administrar
                  </button>
                )}
                {schedule.status === 'administered' && (
                  <div className="text-sm text-gray-600">
                    Por: {schedule.administered_by}
                  </div>
                )}
                <button className="btn-secondary text-sm px-3 py-1">
                  <FileText className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Schedule Modal */}
      {showAdminForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Agregar Horario de Medicación</h2>
                <button
                  onClick={() => setShowAdminForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddSchedule} className="space-y-6">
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
                          {patient.first_name} {patient.last_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Medicamento *
                    </label>
                    <input
                      type="text"
                      value={formData.medication_name}
                      onChange={(e) => setFormData({...formData, medication_name: e.target.value})}
                      className="input-field"
                      placeholder="Nombre del medicamento"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dosis *
                    </label>
                    <input
                      type="text"
                      value={formData.dosage}
                      onChange={(e) => setFormData({...formData, dosage: e.target.value})}
                      className="input-field"
                      placeholder="Ej: 1 tableta, 5ml"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vía de Administración *
                    </label>
                    <select
                      value={formData.route}
                      onChange={(e) => setFormData({...formData, route: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="oral">Oral</option>
                      <option value="intravenosa">Intravenosa</option>
                      <option value="intramuscular">Intramuscular</option>
                      <option value="subcutanea">Subcutánea</option>
                      <option value="topica">Tópica</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frecuencia *
                    </label>
                    <input
                      type="text"
                      value={formData.frequency}
                      onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Cada 8 horas, 3 veces al día"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hora de Inicio *
                    </label>
                    <input
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Notas adicionales sobre la medicación"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Agregar Horario
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAdminForm(false)}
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
    </div>
  );
};

export default MedicationAdministration;
