import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import {
  Heart,
  Thermometer,
  Wind,
  Activity,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  FileText,
  Calendar
} from 'lucide-react';
import Notification from './Notification';

const VitalSigns = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  const { patients } = usePatients();
  
  const [vitalSigns, setVitalSigns] = useState([]);
  const [filteredVitalSigns, setFilteredVitalSigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    temperature: '',
    heart_rate: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    respiratory_rate: '',
    oxygen_saturation: '',
    notes: ''
  });

  useEffect(() => {
    if (!hasPermission('input_vital_signs')) {
      return;
    }
    fetchVitalSigns();
  }, []);

  useEffect(() => {
    filterVitalSigns();
  }, [vitalSigns, searchTerm, filterDate]);

  const fetchVitalSigns = async () => {
    try {
      // Generate simulated vital signs using real patients
      const simulatedVitalSigns = [];
      
      if (patients.length === 0) {
        // Fallback data if no patients exist
        simulatedVitalSigns.push(
          {
            id: 1,
            patient_id: 1,
            patient_name: 'Juan Pérez',
            patient_room: 'Sala 101',
            temperature: 38.2,
            heart_rate: 105,
            blood_pressure_systolic: 145,
            blood_pressure_diastolic: 90,
            respiratory_rate: 22,
            oxygen_saturation: 92,
            measurement_date: new Date().toISOString(),
            measured_by: user?.name || 'Enf. Sistema',
            notes: 'Fiebre alta, taquicardia, hipertensión'
          },
          {
            id: 2,
            patient_id: 2,
            patient_name: 'María García',
            patient_room: 'Sala 102',
            temperature: 36.8,
            heart_rate: 78,
            blood_pressure_systolic: 118,
            blood_pressure_diastolic: 75,
            respiratory_rate: 16,
            oxygen_saturation: 97,
            measurement_date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            measured_by: user?.name || 'Enf. Sistema',
            notes: 'Paciente estable'
          }
        );
      } else {
        // Use real patients with simulated vital signs
        patients.forEach((patient, index) => {
          const hoursAgo = index * 2; // Different times for each patient
          const measurementDate = new Date(Date.now() - 1000 * 60 * 60 * hoursAgo).toISOString();
          
          // Generate realistic vital signs with some abnormalities
          let temperature, heartRate, systolic, diastolic, respiratoryRate, oxygenSat, notes;
          
          if (index === 0) {
            // First patient with some issues
            temperature = (Math.random() * 2 + 37).toFixed(1);
            heartRate = Math.floor(Math.random() * 30) + 85;
            systolic = Math.floor(Math.random() * 20) + 130;
            diastolic = Math.floor(Math.random() * 15) + 80;
            respiratoryRate = Math.floor(Math.random() * 6) + 18;
            oxygenSat = Math.floor(Math.random() * 8) + 90;
            notes = 'Signos vitales elevados, requiere monitoreo';
          } else if (index === 1) {
            // Second patient stable
            temperature = (Math.random() * 1 + 36.5).toFixed(1);
            heartRate = Math.floor(Math.random() * 20) + 65;
            systolic = Math.floor(Math.random() * 20) + 110;
            diastolic = Math.floor(Math.random() * 15) + 65;
            respiratoryRate = Math.floor(Math.random() * 4) + 14;
            oxygenSat = Math.floor(Math.random() * 5) + 95;
            notes = 'Paciente estable';
          } else {
            // Other patients with mixed conditions
            temperature = (Math.random() * 2.5 + 36).toFixed(1);
            heartRate = Math.floor(Math.random() * 40) + 60;
            systolic = Math.floor(Math.random() * 40) + 100;
            diastolic = Math.floor(Math.random() * 25) + 60;
            respiratoryRate = Math.floor(Math.random() * 8) + 12;
            oxygenSat = Math.floor(Math.random() * 15) + 85;
            notes = 'Monitoreo rutinario';
          }
          
          simulatedVitalSigns.push({
            id: patient.id,
            patient_id: patient.id,
            patient_name: `${patient.first_name} ${patient.last_name}`,
            patient_room: patient.room || 'Sin asignar',
            temperature: parseFloat(temperature),
            heart_rate: heartRate,
            blood_pressure_systolic: systolic,
            blood_pressure_diastolic: diastolic,
            respiratory_rate: respiratoryRate,
            oxygen_saturation: oxygenSat,
            measurement_date: measurementDate,
            measured_by: user?.name || 'Enf. Sistema',
            notes: notes
          });
        });
      }
      
      setVitalSigns(simulatedVitalSigns);
    } catch (error) {
      showError('Error al cargar signos vitales');
    } finally {
      setLoading(false);
    }
  };

  const filterVitalSigns = () => {
    let filtered = [...vitalSigns];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(vs =>
        vs.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vs.patient_room.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vs.notes.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(vs => vs.measurement_date.split('T')[0] === today);
        break;
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(vs => vs.measurement_date >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(vs => vs.measurement_date >= monthAgo);
        break;
    }

    setFilteredVitalSigns(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newVitalSigns = {
        id: vitalSigns.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        temperature: parseFloat(formData.temperature),
        heart_rate: parseInt(formData.heart_rate),
        blood_pressure_systolic: parseInt(formData.blood_pressure_systolic),
        blood_pressure_diastolic: parseInt(formData.blood_pressure_diastolic),
        respiratory_rate: parseInt(formData.respiratory_rate),
        oxygen_saturation: parseInt(formData.oxygen_saturation),
        measurement_date: new Date().toISOString(),
        measured_by: user?.name || 'Enf. Sistema',
        notes: formData.notes
      };

      setVitalSigns(prev => [newVitalSigns, ...prev]);
      showSuccess(`✓ Signos vitales registrados para ${patient?.name || 'Paciente'}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al registrar signos vitales');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      temperature: '',
      heart_rate: '',
      blood_pressure_systolic: '',
      blood_pressure_diastolic: '',
      respiratory_rate: '',
      oxygen_saturation: '',
      notes: ''
    });
  };

  const getVitalStatus = (vitalSigns) => {
    const alerts = [];
    
    // Temperature
    if (vitalSigns.temperature < 36 || vitalSigns.temperature > 37.5) {
      alerts.push('Temperatura anormal');
    }
    
    // Heart rate
    if (vitalSigns.heart_rate < 60 || vitalSigns.heart_rate > 100) {
      alerts.push('Frecuencia cardíaca anormal');
    }
    
    // Blood pressure
    if (vitalSigns.blood_pressure_systolic > 140 || vitalSigns.blood_pressure_diastolic > 90) {
      alerts.push('Presión arterial alta');
    } else if (vitalSigns.blood_pressure_systolic < 90 || vitalSigns.blood_pressure_diastolic < 60) {
      alerts.push('Presión arterial baja');
    }
    
    // Oxygen saturation
    if (vitalSigns.oxygen_saturation < 95) {
      alerts.push('Saturación de oxígeno baja');
    }
    
    // Respiratory rate
    if (vitalSigns.respiratory_rate < 12 || vitalSigns.respiratory_rate > 20) {
      alerts.push('Frecuencia respiratoria anormal');
    }

    if (alerts.length === 0) {
      return { status: 'normal', color: 'text-green-600', bgColor: 'bg-green-100' };
    } else if (alerts.length <= 2) {
      return { status: 'warning', color: 'text-yellow-600', bgColor: 'bg-yellow-100', alerts };
    } else {
      return { status: 'critical', color: 'text-red-600', bgColor: 'bg-red-100', alerts };
    }
  };

  const getVitalIcon = (type) => {
    switch (type) {
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      case 'heart_rate': return <Heart className="w-4 h-4" />;
      case 'blood_pressure': return <Activity className="w-4 h-4" />;
      case 'respiratory_rate': return <Wind className="w-4 h-4" />;
      case 'oxygen_saturation': return <Wind className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  if (!hasPermission('input_vital_signs')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para registrar signos vitales</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando signos vitales...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Signos Vitales</h1>
          <p className="text-gray-600">Registro y monitoreo de signos vitales de pacientes</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Registrar Signos
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredVitalSigns.length > 0 ? 
                  (filteredVitalSigns.reduce((sum, vs) => sum + vs.temperature, 0) / filteredVitalSigns.length).toFixed(1) : 
                  '0.0'
                }°C
              </p>
              <p className="text-sm text-gray-600">Temp. Promedio</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredVitalSigns.length > 0 ? 
                  Math.round(filteredVitalSigns.reduce((sum, vs) => sum + vs.heart_rate, 0) / filteredVitalSigns.length) : 
                  '0'
                }
              </p>
              <p className="text-sm text-gray-600">FC Promedio</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Wind className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredVitalSigns.length > 0 ? 
                  Math.round(filteredVitalSigns.reduce((sum, vs) => sum + vs.oxygen_saturation, 0) / filteredVitalSigns.length) : 
                  '0'
                }%
              </p>
              <p className="text-sm text-gray-600">SatO2 Promedio</p>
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
                {filteredVitalSigns.filter(vs => getVitalStatus(vs).status === 'critical').length}
              </p>
              <p className="text-sm text-gray-600">Casos Críticos</p>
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
              placeholder="Buscar signos vitales..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="input-field"
            >
              <option value="today">Hoy</option>
              <option value="week">Última semana</option>
              <option value="month">Último mes</option>
              <option value="all">Todos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vital Signs List */}
      <div className="space-y-3">
        {filteredVitalSigns.map((vitalSign) => {
          const status = getVitalStatus(vitalSign);
          return (
            <div key={vitalSign.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.bgColor}`}>
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{vitalSign.patient_name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${status.bgColor} ${status.color}`}>
                        {status.status === 'normal' ? 'Normal' : 
                         status.status === 'warning' ? 'Precaución' : 'Crítico'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {vitalSign.patient_room}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(vitalSign.measurement_date).toLocaleString('es-ES')}
                      </span>
                      <span>Por: {vitalSign.measured_by}</span>
                    </div>
                    {vitalSign.notes && (
                      <p className="text-sm text-gray-600 mt-2">Nota: {vitalSign.notes}</p>
                    )}
                    {status.alerts && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-red-600">Alertas:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {status.alerts.map((alert, index) => (
                            <span key={index} className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                              {alert}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="text-center p-2 bg-red-50 rounded">
                    <Thermometer className="w-4 h-4 text-red-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">Temperatura</p>
                    <p className="font-semibold">{vitalSign.temperature}°C</p>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <Heart className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">FC</p>
                    <p className="font-semibold">{vitalSign.heart_rate}</p>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded">
                    <Activity className="w-4 h-4 text-purple-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">PA</p>
                    <p className="font-semibold">{vitalSign.blood_pressure_systolic}/{vitalSign.blood_pressure_diastolic}</p>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded">
                    <Wind className="w-4 h-4 text-green-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">FR</p>
                    <p className="font-semibold">{vitalSign.respiratory_rate}</p>
                  </div>
                  <div className="text-center p-2 bg-cyan-50 rounded">
                    <Wind className="w-4 h-4 text-cyan-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">SatO2</p>
                    <p className="font-semibold">{vitalSign.oxygen_saturation}%</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Vital Signs Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Registrar Signos Vitales</h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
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

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Temperatura (°C) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.temperature}
                      onChange={(e) => setFormData({...formData, temperature: e.target.value})}
                      className="input-field"
                      placeholder="36.5"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frecuencia Cardíaca (lpm) *
                    </label>
                    <input
                      type="number"
                      value={formData.heart_rate}
                      onChange={(e) => setFormData({...formData, heart_rate: e.target.value})}
                      className="input-field"
                      placeholder="72"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frecuencia Respiratoria (rpm) *
                    </label>
                    <input
                      type="number"
                      value={formData.respiratory_rate}
                      onChange={(e) => setFormData({...formData, respiratory_rate: e.target.value})}
                      className="input-field"
                      placeholder="16"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Presión Sistólica (mmHg) *
                    </label>
                    <input
                      type="number"
                      value={formData.blood_pressure_systolic}
                      onChange={(e) => setFormData({...formData, blood_pressure_systolic: e.target.value})}
                      className="input-field"
                      placeholder="120"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Presión Diastólica (mmHg) *
                    </label>
                    <input
                      type="number"
                      value={formData.blood_pressure_diastolic}
                      onChange={(e) => setFormData({...formData, blood_pressure_diastolic: e.target.value})}
                      className="input-field"
                      placeholder="80"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Saturación de Oxígeno (%) *
                    </label>
                    <input
                      type="number"
                      value={formData.oxygen_saturation}
                      onChange={(e) => setFormData({...formData, oxygen_saturation: e.target.value})}
                      className="input-field"
                      placeholder="98"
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
                    placeholder="Observaciones sobre el estado del paciente..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Registrar Signos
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

export default VitalSigns;
