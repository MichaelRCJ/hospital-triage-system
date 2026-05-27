import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  Activity,
  Thermometer,
  Droplet,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import Notification from './Notification';

const InfectionControl = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  
  const [infectionReports, setInfectionReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    infection_type: 'wound',
    infection_location: '',
    symptoms: '',
    risk_factors: '',
    prevention_measures: '',
    treatment_plan: '',
    isolation_required: false,
    isolation_type: '',
    follow_up_date: ''
  });

  useEffect(() => {
    if (!hasPermission('infection_control')) {
      return;
    }
    fetchInfectionReports();
    fetchPatients();
  }, []);

  useEffect(() => {
    filterReports();
  }, [infectionReports, searchTerm, filterStatus, filterDate]);

  const fetchInfectionReports = async () => {
    try {
      // Simulated infection control reports
      const simulatedReports = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          infection_type: 'wound',
          infection_location: 'Abdomen - Sitio quirúrgico',
          symptoms: 'Eritema, calor local, secreción purulenta',
          risk_factors: 'Diabetes, obesidad, cirugía mayor',
          prevention_measures: 'Asepsia estricta, curaciones estériles',
          treatment_plan: 'Antibióticos de amplio espectro, curaciones diarias',
          isolation_required: false,
          isolation_type: '',
          status: 'active',
          severity: 'moderate',
          report_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          follow_up_date: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
          reported_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          infection_type: 'respiratory',
          infection_location: 'Tracto respiratorio superior',
          symptoms: 'Tos, fiebre, secreción nasal purulenta',
          risk_factors: 'Edad avanzada, inmunosupresión',
          prevention_measures: 'Uso de mascarilla, lavado de manos frecuente',
          treatment_plan: 'Antibióticos específicos, aislamiento de contacto',
          isolation_required: true,
          isolation_type: 'contact',
          status: 'active',
          severity: 'high',
          report_date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
          follow_up_date: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
          reported_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          infection_type: 'bloodstream',
          infection_location: 'Corriente sanguínea',
          symptoms: 'Fiebre alta, hipotensión, taquicardia',
          risk_factors: 'Catéter venoso central, ventilación mecánica',
          prevention_measures: 'Cuidado estricto de catéteres, asepsia',
          treatment_plan: 'Antibióticos IV, remoción de catéter',
          isolation_required: true,
          isolation_type: 'contact',
          status: 'critical',
          severity: 'critical',
          report_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          follow_up_date: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
          reported_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 4,
          patient_id: 4,
          patient_name: 'Ana Martínez',
          patient_room: 'Sala 103',
          infection_type: 'urinary',
          infection_location: 'Tracto urinario',
          symptoms: 'Dolor suprapúbico, disuria, orina turbia',
          risk_factors: 'Sonda vesical, sexo femenino',
          prevention_measures: 'Cuidado de sonda, hidratación adecuada',
          treatment_plan: 'Antibióticos específicos, retiro de sonda',
          isolation_required: false,
          isolation_type: '',
          status: 'resolved',
          severity: 'low',
          report_date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
          follow_up_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          reported_by: user?.name || 'Enf. Sistema'
        }
      ];

      setInfectionReports(simulatedReports);
    } catch (error) {
      showError('Error al cargar reportes de control de infecciones');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      // Simulated patients data
      const simulatedPatients = [
        { id: 1, name: 'Juan Pérez', room: 'Sala 101' },
        { id: 2, name: 'María García', room: 'Sala 102' },
        { id: 3, name: 'Carlos López', room: 'UCI 1' },
        { id: 4, name: 'Ana Martínez', room: 'Sala 103' },
        { id: 5, name: 'Roberto Díaz', room: 'Sala 104' }
      ];

      setPatients(simulatedPatients);
    } catch (error) {
      showError('Error al cargar pacientes');
    }
  };

  const filterReports = () => {
    let filtered = [...infectionReports];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.infection_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.symptoms.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(report => report.status === filterStatus);
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(report => report.report_date.split('T')[0] === today);
        break;
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(report => report.report_date >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(report => report.report_date >= monthAgo);
        break;
    }

    setFilteredReports(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newReport = {
        id: infectionReports.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        infection_type: formData.infection_type,
        infection_location: formData.infection_location,
        symptoms: formData.symptoms,
        risk_factors: formData.risk_factors,
        prevention_measures: formData.prevention_measures,
        treatment_plan: formData.treatment_plan,
        isolation_required: formData.isolation_required,
        isolation_type: formData.isolation_required ? formData.isolation_type : '',
        status: 'active',
        severity: 'moderate',
        report_date: new Date().toISOString(),
        follow_up_date: formData.follow_up_date,
        reported_by: user?.name || 'Enf. Sistema'
      };

      setInfectionReports(prev => [newReport, ...prev]);
      showSuccess(`✓ Reporte de infección creado para ${patient?.name || 'Paciente'}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al crear reporte de infección');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      infection_type: 'wound',
      infection_location: '',
      symptoms: '',
      risk_factors: '',
      prevention_measures: '',
      treatment_plan: '',
      isolation_required: false,
      isolation_type: '',
      follow_up_date: ''
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800';
      case 'critical': return 'bg-purple-100 text-purple-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'monitoring': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getInfectionTypeColor = (type) => {
    switch (type) {
      case 'wound': return 'bg-red-50 text-red-700';
      case 'respiratory': return 'bg-blue-50 text-blue-700';
      case 'bloodstream': return 'bg-purple-50 text-purple-700';
      case 'urinary': return 'bg-yellow-50 text-yellow-700';
      case 'gastrointestinal': return 'bg-green-50 text-green-700';
      case 'skin': return 'bg-orange-50 text-orange-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  if (!hasPermission('infection_control')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para control de infecciones</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando reportes de control de infecciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Control de Infecciones</h1>
          <p className="text-gray-600">Monitoreo y gestión de casos de infecciones hospitalarias</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Reporte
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
                {filteredReports.filter(r => r.status === 'active').length}
              </p>
              <p className="text-sm text-gray-600">Infecciones Activas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredReports.filter(r => r.isolation_required).length}
              </p>
              <p className="text-sm text-gray-600">En Aislamiento</p>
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
                {filteredReports.filter(r => r.status === 'resolved').length}
              </p>
              <p className="text-sm text-gray-600">Resueltos</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredReports.filter(r => r.severity === 'critical').length}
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
              placeholder="Buscar reportes de infecciones..."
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
              <option value="critical">Críticas</option>
              <option value="monitoring">En monitoreo</option>
              <option value="resolved">Resueltas</option>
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
              <option value="all">Todos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Infection Reports List */}
      <div className="space-y-3">
        {filteredReports.map((report) => (
          <div key={report.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(report.status).split(' ')[0]}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{report.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status === 'active' ? 'Activa' :
                       report.status === 'critical' ? 'Crítica' :
                       report.status === 'monitoring' ? 'Monitoreo' : 'Resuelta'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getInfectionTypeColor(report.infection_type)}`}>
                      {report.infection_type === 'wound' ? 'Herida' :
                       report.infection_type === 'respiratory' ? 'Respiratoria' :
                       report.infection_type === 'bloodstream' ? 'Sanguínea' :
                       report.infection_type === 'urinary' ? 'Urinaria' :
                       report.infection_type === 'gastrointestinal' ? 'Gastrointestinal' : 'Cutánea'}
                    </span>
                    {report.isolation_required && (
                      <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                        <Shield className="w-3 h-3 inline mr-1" />
                        Aislamiento
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {report.patient_room}
                    </span>
                    <span className={`font-medium ${getSeverityColor(report.severity)}`}>
                      Severidad: {report.severity === 'low' ? 'Baja' :
                               report.severity === 'moderate' ? 'Moderada' :
                               report.severity === 'high' ? 'Alta' : 'Crítica'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 mt-2">
                    <strong>Ubicación:</strong> {report.infection_location}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Síntomas:</strong> {report.symptoms}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Reportado: {new Date(report.report_date).toLocaleString('es-ES')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Seguimiento: {new Date(report.follow_up_date).toLocaleDateString('es-ES')}
                    </span>
                    <span>Por: {report.reported_by}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Edit className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Infection Report Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nuevo Reporte de Infección</h2>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Infección *
                    </label>
                    <select
                      value={formData.infection_type}
                      onChange={(e) => setFormData({...formData, infection_type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="wound">Herida/Quirúrgica</option>
                      <option value="respiratory">Respiratoria</option>
                      <option value="bloodstream">Sanguínea/Sépsis</option>
                      <option value="urinary">Urinaria</option>
                      <option value="gastrointestinal">Gastrointestinal</option>
                      <option value="skin">Cutánea</option>
                      <option value="other">Otra</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ubicación de la Infección *
                    </label>
                    <input
                      type="text"
                      value={formData.infection_location}
                      onChange={(e) => setFormData({...formData, infection_location: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Abdomen - Sitio quirúrgico"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Síntomas *
                  </label>
                  <textarea
                    value={formData.symptoms}
                    onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Describir los síntomas observados..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Factores de Riesgo
                  </label>
                  <textarea
                    value={formData.risk_factors}
                    onChange={(e) => setFormData({...formData, risk_factors: e.target.value})}
                    className="input-field"
                    rows={2}
                    placeholder="Factores que predisponen a la infección..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medidas de Prevención
                  </label>
                  <textarea
                    value={formData.prevention_measures}
                    onChange={(e) => setFormData({...formData, prevention_measures: e.target.value})}
                    className="input-field"
                    rows={2}
                    placeholder="Medidas preventivas implementadas..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Plan de Tratamiento *
                  </label>
                  <textarea
                    value={formData.treatment_plan}
                    onChange={(e) => setFormData({...formData, treatment_plan: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Tratamiento implementado..."
                    required
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                    <input
                      type="checkbox"
                      id="isolation_required"
                      checked={formData.isolation_required}
                      onChange={(e) => setFormData({...formData, isolation_required: e.target.checked})}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label htmlFor="isolation_required" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-gray-700">Se requiere aislamiento</span>
                    </label>
                  </div>

                  {formData.isolation_required && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipo de Aislamiento
                      </label>
                      <select
                        value={formData.isolation_type}
                        onChange={(e) => setFormData({...formData, isolation_type: e.target.value})}
                        className="input-field"
                      >
                        <option value="">Seleccionar tipo</option>
                        <option value="contact">Contacto</option>
                        <option value="droplet">Gotas</option>
                        <option value="airborne">Aéreo</option>
                        <option value="protective">Protector</option>
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha de Seguimiento
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.follow_up_date}
                    onChange={(e) => setFormData({...formData, follow_up_date: e.target.value})}
                    className="input-field"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Crear Reporte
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

export default InfectionControl;
