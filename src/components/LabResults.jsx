import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import {
  Microscope,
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
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react';
import Notification from './Notification';

const LabResults = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  const { patients: registeredPatients } = usePatients();
  
  const [labResults, setLabResults] = useState([]);
  const [testTypes, setTestTypes] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    test_type: '',
    test_name: '',
    result_value: '',
    reference_range: '',
    unit: '',
    status: 'normal',
    notes: '',
    sample_date: '',
    result_date: '',
    ordered_by: user?.name || 'Dr. Sistema'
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
    if (!hasPermission('view_lab_results')) {
      return;
    }
    fetchLabResults();
    fetchTestTypes();
  }, [registeredPatients]);

  useEffect(() => {
    filterResults();
  }, [labResults, searchTerm, filterStatus, filterDate]);

  const fetchLabResults = async () => {
    try {
      // Simulated lab results data
      const simulatedResults = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          test_type: 'hematology',
          test_name: 'Hemoglobina',
          result_value: 12.5,
          reference_range: '12.0-16.0',
          unit: 'g/dL',
          status: 'normal',
          notes: 'Dentro de rangos normales',
          sample_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          result_date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          ordered_by: 'Dr. Juan Pérez',
          reviewed_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 2,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          test_type: 'chemistry',
          test_name: 'Creatinina',
          result_value: 1.8,
          reference_range: '0.6-1.2',
          unit: 'mg/dL',
          status: 'abnormal',
          notes: 'Elevado, requiere seguimiento',
          sample_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          result_date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          ordered_by: 'Dr. Juan Pérez',
          reviewed_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 3,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          test_type: 'microbiology',
          test_name: 'Urocultivo',
          result_value: 'E. coli >100,000 UFC/mL',
          reference_range: '<1000 UFC/mL',
          unit: 'UFC/mL',
          status: 'critical',
          notes: 'Infección del tracto urinario, sensible a nitrofurantoína',
          sample_date: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
          result_date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
          ordered_by: 'Dra. Ana Martínez',
          reviewed_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 4,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          test_type: 'chemistry',
          test_name: 'Glucosa',
          result_value: 245,
          reference_range: '70-100',
          unit: 'mg/dL',
          status: 'abnormal',
          notes: 'Hiperglucemia, requiere ajuste de insulina',
          sample_date: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
          result_date: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
          ordered_by: 'Dr. Juan Pérez',
          reviewed_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 5,
          patient_id: 4,
          patient_name: 'Ana Martínez',
          patient_room: 'Sala 103',
          test_type: 'hematology',
          test_name: 'Leucocitos',
          result_value: 14500,
          reference_range: '4000-11000',
          unit: 'mm³',
          status: 'abnormal',
          notes: 'Leucocitosis, probable respuesta inflamatoria post-operatoria',
          sample_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          result_date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
          ordered_by: 'Dra. Ana Martínez',
          reviewed_by: user?.name || 'Dr. Sistema'
        }
      ];

      setLabResults(simulatedResults);
    } catch (error) {
      showError('Error al cargar resultados de laboratorio');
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

  const fetchTestTypes = async () => {
    try {
      // Simulated test types data
      const simulatedTestTypes = [
        { id: 1, name: 'hematology', display_name: 'Hematología' },
        { id: 2, name: 'chemistry', display_name: 'Química Sanguínea' },
        { id: 3, name: 'microbiology', display_name: 'Microbiología' },
        { id: 4, name: 'immunology', display_name: 'Inmunología' },
        { id: 5, name: 'hormones', display_name: 'Hormonas' },
        { id: 6, name: 'toxicology', display_name: 'Toxicología' }
      ];

      setTestTypes(simulatedTestTypes);
    } catch (error) {
      showError('Error al cargar tipos de pruebas');
    }
  };

  const filterResults = () => {
    let filtered = [...labResults];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(result =>
        result.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.test_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.test_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(result => result.status === filterStatus);
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(result => result.result_date.split('T')[0] === today);
        break;
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(result => result.result_date >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(result => result.result_date >= monthAgo);
        break;
    }

    setFilteredResults(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newResult = {
        id: labResults.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        test_type: formData.test_type,
        test_name: formData.test_name,
        result_value: formData.result_value,
        reference_range: formData.reference_range,
        unit: formData.unit,
        status: formData.status,
        notes: formData.notes,
        sample_date: formData.sample_date,
        result_date: formData.result_date,
        ordered_by: formData.ordered_by,
        reviewed_by: user?.name || 'Dr. Sistema'
      };

      setLabResults(prev => [newResult, ...prev]);
      showSuccess(`✓ Resultado de laboratorio agregado para ${patient?.name || 'Paciente'} - ${formData.test_name}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al agregar resultado de laboratorio');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      test_type: '',
      test_name: '',
      result_value: '',
      reference_range: '',
      unit: '',
      status: 'normal',
      notes: '',
      sample_date: '',
      result_date: '',
      ordered_by: user?.name || 'Dr. Sistema'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'normal': return 'bg-green-100 text-green-800';
      case 'abnormal': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTestTypeColor = (type) => {
    switch (type) {
      case 'hematology': return 'bg-purple-50 text-purple-700';
      case 'chemistry': return 'bg-blue-50 text-blue-700';
      case 'microbiology': return 'bg-green-50 text-green-700';
      case 'immunology': return 'bg-orange-50 text-orange-700';
      case 'hormones': return 'bg-pink-50 text-pink-700';
      case 'toxicology': return 'bg-red-50 text-red-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'normal': return <CheckCircle className="w-4 h-4" />;
      case 'abnormal': return <AlertTriangle className="w-4 h-4" />;
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (current, previous) => {
    if (!previous) return null;
    if (current > previous) return <TrendingUp className="w-3 h-3 text-red-600" />;
    if (current < previous) return <TrendingDown className="w-3 h-3 text-green-600" />;
    return <Activity className="w-3 h-3 text-gray-600" />;
  };

  if (!hasPermission('view_lab_results')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Microscope className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para ver resultados de laboratorio</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando resultados de laboratorio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resultados de Laboratorio</h1>
          <p className="text-gray-600">Gestión y revisión de resultados de pruebas de laboratorio</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Resultado
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredResults.filter(r => r.status === 'normal').length}
              </p>
              <p className="text-sm text-gray-600">Normales</p>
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
                {filteredResults.filter(r => r.status === 'abnormal').length}
              </p>
              <p className="text-sm text-gray-600">Anormales</p>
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
                {filteredResults.filter(r => r.status === 'critical').length}
              </p>
              <p className="text-sm text-gray-600">Críticos</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Microscope className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(filteredResults.map(r => r.patient_name)).size}
              </p>
              <p className="text-sm text-gray-600">Pacientes</p>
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
              placeholder="Buscar resultados..."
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
              <option value="normal">Normales</option>
              <option value="abnormal">Anormales</option>
              <option value="critical">Críticos</option>
              <option value="pending">Pendientes</option>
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

      {/* Lab Results List */}
      <div className="space-y-3">
        {filteredResults.map((result) => (
          <div key={result.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(result.status).split(' ')[0]}`}>
                  {getStatusIcon(result.status)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{result.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(result.status)}`}>
                      {result.status === 'normal' ? 'Normal' :
                       result.status === 'abnormal' ? 'Anormal' :
                       result.status === 'critical' ? 'Crítico' : 'Pendiente'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getTestTypeColor(result.test_type)}`}>
                      {testTypes.find(t => t.name === result.test_type)?.display_name || result.test_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {result.patient_room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(result.result_date).toLocaleDateString('es-ES')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(result.result_date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-800">
                      <strong>{result.test_name}:</strong> 
                      <span className={`ml-2 font-semibold ${
                        result.status === 'critical' ? 'text-red-600' :
                        result.status === 'abnormal' ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {result.result_value} {result.unit}
                      </span>
                      <span className="ml-2 text-gray-600">
                        (Rango: {result.reference_range})
                      </span>
                    </p>
                  </div>
                  {result.notes && (
                    <p className="text-sm text-gray-600 mt-2">
                      <strong>Notas:</strong> {result.notes}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span>Muestra: {new Date(result.sample_date).toLocaleDateString('es-ES')}</span>
                    <span>Solicitado por: {result.ordered_by}</span>
                    <span>Revisado por: {result.reviewed_by}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedResult(result)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Edit className="w-3 h-3" />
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

      {/* New Lab Result Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nuevo Resultado de Laboratorio</h2>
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
                      Tipo de Prueba *
                    </label>
                    <select
                      value={formData.test_type}
                      onChange={(e) => setFormData({...formData, test_type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar tipo</option>
                      {testTypes.map((type) => (
                        <option key={type.id} value={type.name}>
                          {type.display_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre de la Prueba *
                    </label>
                    <input
                      type="text"
                      value={formData.test_name}
                      onChange={(e) => setFormData({...formData, test_name: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Hemoglobina, Glucosa, Creatinina"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Valor del Resultado *
                    </label>
                    <input
                      type="text"
                      value={formData.result_value}
                      onChange={(e) => setFormData({...formData, result_value: e.target.value})}
                      className="input-field"
                      placeholder="Ej: 12.5, 245, Positivo"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rango de Referencia *
                    </label>
                    <input
                      type="text"
                      value={formData.reference_range}
                      onChange={(e) => setFormData({...formData, reference_range: e.target.value})}
                      className="input-field"
                      placeholder="Ej: 12.0-16.0, 70-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Unidades *
                    </label>
                    <input
                      type="text"
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value})}
                      className="input-field"
                      placeholder="Ej: g/dL, mg/dL, mm³"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estado del Resultado *
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="normal">Normal</option>
                      <option value="abnormal">Anormal</option>
                      <option value="critical">Crítico</option>
                      <option value="pending">Pendiente</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de Muestra *
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.sample_date}
                      onChange={(e) => setFormData({...formData, sample_date: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de Resultado *
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.result_date}
                      onChange={(e) => setFormData({...formData, result_date: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Solicitado por *
                    </label>
                    <select
                      value={formData.ordered_by}
                      onChange={(e) => setFormData({...formData, ordered_by: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar médico</option>
                      <option value="Dr. Juan Pérez">Dr. Juan Pérez</option>
                      <option value="Dra. Ana Martínez">Dra. Ana Martínez</option>
                    </select>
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
                    placeholder="Observaciones adicionales sobre el resultado"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Agregar Resultado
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

export default LabResults;
