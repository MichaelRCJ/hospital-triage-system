import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  Heart,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  Camera,
  Edit,
  Trash2,
  FileText,
  Calendar,
  Activity,
  Droplet,
  Shield
} from 'lucide-react';
import Notification from './Notification';

const WoundCare = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  
  const [woundRecords, setWoundRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filteredWoundRecords, setFilteredWoundRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedWound, setSelectedWound] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    wound_location: '',
    wound_type: 'incision',
    wound_size: '',
    wound_depth: '',
    dressing_type: 'sterile',
    exudate_amount: 'none',
    pain_level: '0',
    infection_signs: 'none',
    treatment_notes: '',
    next_dressing_change: ''
  });

  useEffect(() => {
    if (!hasPermission('wound_care')) {
      return;
    }
    fetchWoundRecords();
    fetchPatients();
  }, []);

  useEffect(() => {
    filterWoundRecords();
  }, [woundRecords, searchTerm, filterStatus, filterDate]);

  const fetchWoundRecords = async () => {
    try {
      // Simulated wound care records
      const simulatedWoundRecords = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_room: 'Sala 101',
          wound_location: 'Abdomen - Incisión quirúrgica',
          wound_type: 'incision',
          wound_size: '5cm x 3cm',
          wound_depth: 'Superficial',
          dressing_type: 'esteril',
          exudate_amount: 'minimo',
          pain_level: 3,
          infection_signs: 'none',
          treatment_notes: 'Herida limpia, bordes aproximados, sin signos de infección',
          last_dressing_change: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
          next_dressing_change: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
          status: 'healing',
          treated_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_room: 'Sala 102',
          wound_location: 'Pierna derecha - Úlcera por presión',
          wound_type: 'ulcera',
          wound_size: '4cm x 4cm',
          wound_depth: 'Profundo',
          dressing_type: 'hidrocoloidal',
          exudate_amount: 'moderado',
          pain_level: 6,
          infection_signs: 'erythema',
          treatment_notes: 'Eritema leve alrededor, exudado seroso, requiere limpieza diaria',
          last_dressing_change: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          next_dressing_change: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
          status: 'attention_required',
          treated_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_room: 'UCI 1',
          wound_location: 'Tórax - Drenaje quirúrgico',
          wound_type: 'drenaje',
          wound_size: '1cm x 1cm',
          wound_depth: 'Superficial',
          dressing_type: 'gasas',
          exudate_amount: 'minimo',
          pain_level: 4,
          infection_signs: 'none',
          treatment_notes: 'Sitio de drenaje limpio, sin secreción activa',
          last_dressing_change: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
          next_dressing_change: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(),
          status: 'stable',
          treated_by: user?.name || 'Enf. Sistema'
        },
        {
          id: 4,
          patient_id: 4,
          patient_name: 'Ana Martínez',
          patient_room: 'Sala 103',
          wound_location: 'Brazo izquierdo - Quemadura',
          wound_type: 'quemadura',
          wound_size: '3cm x 2cm',
          wound_depth: 'Parcial',
          dressing_type: 'silicona',
          exudate_amount: 'minimo',
          pain_level: 5,
          infection_signs: 'none',
          treatment_notes: 'Quemadura de segundo grado, en proceso de epitelización',
          last_dressing_change: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
          next_dressing_change: new Date(Date.now() + 1000 * 60 * 60 * 16).toISOString(),
          status: 'improving',
          treated_by: user?.name || 'Enf. Sistema'
        }
      ];

      setWoundRecords(simulatedWoundRecords);
    } catch (error) {
      showError('Error al cargar registros de cuidado de heridas');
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

  const filterWoundRecords = () => {
    let filtered = [...woundRecords];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(wr =>
        wr.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        wr.wound_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        wr.treatment_notes.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(wr => wr.status === filterStatus);
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(wr => wr.last_dressing_change.split('T')[0] === today);
        break;
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(wr => wr.last_dressing_change >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        filtered = filtered.filter(wr => wr.last_dressing_change >= monthAgo);
        break;
    }

    setFilteredWoundRecords(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newWoundRecord = {
        id: woundRecords.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_room: patient?.room || 'Sin asignar',
        wound_location: formData.wound_location,
        wound_type: formData.wound_type,
        wound_size: formData.wound_size,
        wound_depth: formData.wound_depth,
        dressing_type: formData.dressing_type,
        exudate_amount: formData.exudate_amount,
        pain_level: parseInt(formData.pain_level),
        infection_signs: formData.infection_signs,
        treatment_notes: formData.treatment_notes,
        last_dressing_change: new Date().toISOString(),
        next_dressing_change: formData.next_dressing_change,
        status: formData.infection_signs === 'none' ? 'healing' : 'attention_required',
        treated_by: user?.name || 'Enf. Sistema'
      };

      setWoundRecords(prev => [newWoundRecord, ...prev]);
      showSuccess(`✓ Registro de cuidado creado para ${patient?.name || 'Paciente'}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al crear registro de cuidado de heridas');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      wound_location: '',
      wound_type: 'incision',
      wound_size: '',
      wound_depth: '',
      dressing_type: 'sterile',
      exudate_amount: 'none',
      pain_level: '0',
      infection_signs: 'none',
      treatment_notes: '',
      next_dressing_change: ''
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healing': return 'bg-green-100 text-green-800';
      case 'improving': return 'bg-blue-100 text-blue-800';
      case 'stable': return 'bg-yellow-100 text-yellow-800';
      case 'attention_required': return 'bg-red-100 text-red-800';
      case 'critical': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healing': return <CheckCircle className="w-4 h-4" />;
      case 'improving': return <Activity className="w-4 h-4" />;
      case 'stable': return <Clock className="w-4 h-4" />;
      case 'attention_required': return <AlertTriangle className="w-4 h-4" />;
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getExudateColor = (amount) => {
    switch (amount) {
      case 'none': return 'text-green-600';
      case 'minimo': return 'text-yellow-600';
      case 'moderado': return 'text-orange-600';
      case 'abundante': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getInfectionColor = (signs) => {
    switch (signs) {
      case 'none': return 'text-green-600';
      case 'erythema': return 'text-yellow-600';
      case 'edema': return 'text-orange-600';
      case 'pus': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!hasPermission('wound_care')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para realizar cuidado de heridas</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando registros de cuidado de heridas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cuidado de Heridas</h1>
          <p className="text-gray-600">Gestión y seguimiento de cuidado de heridas y curaciones</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Registro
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
                {filteredWoundRecords.filter(wr => wr.status === 'healing').length}
              </p>
              <p className="text-sm text-gray-600">En Proceso de Sanación</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredWoundRecords.filter(wr => wr.status === 'improving').length}
              </p>
              <p className="text-sm text-gray-600">Mejorando</p>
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
                {filteredWoundRecords.filter(wr => wr.status === 'attention_required').length}
              </p>
              <p className="text-sm text-gray-600">Requieren Atención</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Droplet className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredWoundRecords.filter(wr => wr.exudate_amount !== 'none').length}
              </p>
              <p className="text-sm text-gray-600">Con Exudado</p>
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
              placeholder="Buscar registros de heridas..."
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
              <option value="healing">Sanando</option>
              <option value="improving">Mejorando</option>
              <option value="stable">Estable</option>
              <option value="attention_required">Requiere atención</option>
              <option value="critical">Crítico</option>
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

      {/* Wound Records List */}
      <div className="space-y-3">
        {filteredWoundRecords.map((wound) => (
          <div key={wound.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(wound.status).split(' ')[0]}`}>
                  {getStatusIcon(wound.status)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{wound.patient_name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(wound.status)}`}>
                      {wound.status === 'healing' ? 'Sanando' :
                       wound.status === 'improving' ? 'Mejorando' :
                       wound.status === 'stable' ? 'Estable' :
                       wound.status === 'attention_required' ? 'Requiere atención' : 'Crítico'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {wound.patient_room}
                    </span>
                    <span className="capitalize">{wound.wound_type}</span>
                    <span>{wound.wound_size}</span>
                  </div>
                  <p className="text-sm text-gray-800 mt-2">
                    <strong>Ubicación:</strong> {wound.wound_location}
                  </p>
                  <div className="flex items-center gap-4 text-sm mt-2">
                    <span className="flex items-center gap-1">
                      <Droplet className="w-3 h-3" />
                      <span className={getExudateColor(wound.exudate_amount)}>
                        Exudado: {wound.exudate_amount}
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      <span className={getInfectionColor(wound.infection_signs)}>
                        Infección: {wound.infection_signs === 'none' ? 'No' : wound.infection_signs}
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      Dolor: {wound.pain_level}/10
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{wound.treatment_notes}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Último cambio: {new Date(wound.last_dressing_change).toLocaleString('es-ES')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Próximo cambio: {new Date(wound.next_dressing_change).toLocaleString('es-ES')}
                    </span>
                    <span>Por: {wound.treated_by}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedWound(wound)}
                    className="btn-secondary text-xs px-3 py-1"
                  >
                    <FileText className="w-3 h-3" />
                  </button>
                  <button className="btn-secondary text-xs px-3 py-1">
                    <Camera className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Wound Record Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nuevo Registro de Cuidado de Heridas</h2>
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
                      Ubicación de la Herida *
                    </label>
                    <input
                      type="text"
                      value={formData.wound_location}
                      onChange={(e) => setFormData({...formData, wound_location: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Abdomen - Incisión quirúrgica"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Herida *
                    </label>
                    <select
                      value={formData.wound_type}
                      onChange={(e) => setFormData({...formData, wound_type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="incision">Incisión</option>
                      <option value="ulcera">Úlcera</option>
                      <option value="quemadura">Quemadura</option>
                      <option value="abrasion">Abrasion</option>
                      <option value="laceracion">Laceración</option>
                      <option value="drenaje">Drenaje</option>
                      <option value="puncion">Punción</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tamaño de la Herida *
                    </label>
                    <input
                      type="text"
                      value={formData.wound_size}
                      onChange={(e) => setFormData({...formData, wound_size: e.target.value})}
                      className="input-field"
                      placeholder="Ej: 5cm x 3cm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Profundidad *
                    </label>
                    <select
                      value={formData.wound_depth}
                      onChange={(e) => setFormData({...formData, wound_depth: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar profundidad</option>
                      <option value="superficial">Superficial</option>
                      <option value="parcial">Parcial</option>
                      <option value="profundo">Profundo</option>
                      <option value="completo">Completo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Vendaje *
                    </label>
                    <select
                      value={formData.dressing_type}
                      onChange={(e) => setFormData({...formData, dressing_type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="esteril">Esteril</option>
                      <option value="gasas">Gasas</option>
                      <option value="hidrocoloidal">Hidrocoloidal</option>
                      <option value="silicona">Silicona</option>
                      <option value="alginato">Alginato</option>
                      <option value="espuma">Espuma</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cantidad de Exudado *
                    </label>
                    <select
                      value={formData.exudate_amount}
                      onChange={(e) => setFormData({...formData, exudate_amount: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="none">Ninguno</option>
                      <option value="minimo">Mínimo</option>
                      <option value="moderado">Moderado</option>
                      <option value="abundante">Abundante</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nivel de Dolor (0-10) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={formData.pain_level}
                      onChange={(e) => setFormData({...formData, pain_level: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Signos de Infección *
                    </label>
                    <select
                      value={formData.infection_signs}
                      onChange={(e) => setFormData({...formData, infection_signs: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="none">Ninguno</option>
                      <option value="erythema">Eritema</option>
                      <option value="edema">Edema</option>
                      <option value="pus">Pus</option>
                      <option value="malodor">Mal olor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Próximo Cambio de Vendaje
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.next_dressing_change}
                      onChange={(e) => setFormData({...formData, next_dressing_change: e.target.value})}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas del Tratamiento *
                  </label>
                  <textarea
                    value={formData.treatment_notes}
                    onChange={(e) => setFormData({...formData, treatment_notes: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Descripción detallada del estado de la herida y tratamiento realizado..."
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Crear Registro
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

export default WoundCare;
