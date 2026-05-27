import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import usePatients from '../hooks/usePatients';
import {
  FileText,
  User,
  Calendar,
  Stethoscope,
  Plus,
  Search,
  Activity,
  Heart,
  Clock,
  CheckCircle,
  AlertCircle,
  Filter
} from 'lucide-react';

const MedicalHistory = () => {
  const { user, hasPermission } = useAuth();
  const { patients } = usePatients();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [formData, setFormData] = useState({
    diagnosis: '',
    treatment: '',
    medications: '',
    observations: '',
    follow_up_required: false,
    follow_up_date: '',
    status: 'active'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (selectedPatient) {
      fetchMedicalRecords(selectedPatient.id);
    }
  }, [selectedPatient]);

  
  const fetchMedicalRecords = (patientId) => {
    try {
      // Obtener registros médicos del localStorage o crear array vacío
      const savedRecords = localStorage.getItem('medicalRecords');
      const allRecords = savedRecords ? JSON.parse(savedRecords) : [];
      const patientRecords = allRecords.filter(record => record.patient_id === patientId);
      setMedicalRecords(patientRecords);
    } catch (error) {
      setError('Error al cargar historial médico');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) {
      setError('Por favor seleccione un paciente');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Crear nuevo registro médico
      const newRecord = {
        id: Date.now(), // ID único basado en timestamp
        patient_id: selectedPatient.id,
        patient_name: `${selectedPatient.first_name} ${selectedPatient.last_name}`,
        ...formData,
        created_by: user?.name || user?.username || 'Usuario',
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString()
      };

      // Guardar en localStorage
      const savedRecords = localStorage.getItem('medicalRecords');
      const allRecords = savedRecords ? JSON.parse(savedRecords) : [];
      const updatedRecords = [...allRecords, newRecord];
      localStorage.setItem('medicalRecords', JSON.stringify(updatedRecords));
      
      setSuccess('Registro médico creado exitosamente');
      setFormData({
        diagnosis: '',
        treatment: '',
        medications: '',
        observations: '',
        follow_up_required: false,
        follow_up_date: '',
        status: 'active'
      });
      setShowRecordForm(false);
      fetchMedicalRecords(selectedPatient.id);
    } catch (error) {
      setError('Error al crear registro médico');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'completed': return 'Completado';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const filteredRecords = medicalRecords.filter(record => {
    const matchesSearch = record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.treatment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || record.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (!hasPermission('view_histories') && !hasPermission('full_access')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para ver historiales médicos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Historial Médico</h1>
          <p className="text-gray-600">Gestión de registros médicos de pacientes</p>
        </div>
        {hasPermission('create_medical_records') && (
          <button
            onClick={() => setShowRecordForm(true)}
            disabled={!selectedPatient}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuevo Registro
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Selection */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Seleccionar Paciente</h2>
            <div className="space-y-2">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    selectedPatient?.id === patient.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {patient.first_name} {patient.last_name}
                      </p>
                      <p className="text-sm text-gray-600">{patient.ci}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Patient Info */}
          {selectedPatient && (
            <div className="card mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Paciente</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">
                    {selectedPatient.first_name} {selectedPatient.last_name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">
                    {new Date(selectedPatient.birth_date).toLocaleDateString('es-ES')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">
                    Tipo de sangre: {selectedPatient.blood_type || 'No registrado'}
                  </span>
                </div>
                {selectedPatient.allergies && (
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                    <span className="text-sm text-gray-600">
                      Alergias: {selectedPatient.allergies}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Medical Records */}
        <div className="lg:col-span-2">
          {selectedPatient ? (
            <>
              {/* Search and Filter */}
              <div className="card mb-6">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Buscar en historial..."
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
                      <option value="active">Activos</option>
                      <option value="completed">Completados</option>
                      <option value="cancelled">Cancelados</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Records List */}
              <div className="space-y-4">
                {filteredRecords.length === 0 ? (
                  <div className="card text-center py-8">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No se encontraron registros médicos</p>
                  </div>
                ) : (
                  filteredRecords.map((record) => (
                    <div key={record.id} className="card">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Stethoscope className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">Registro Médico</h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              {new Date(record.record_date).toLocaleDateString('es-ES')}
                              <Clock className="w-4 h-4 ml-2" />
                              {new Date(record.record_date).toLocaleTimeString('es-ES', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(record.status)}`}>
                          {getStatusLabel(record.status)}
                        </span>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Diagnóstico</h4>
                          <p className="text-gray-700">{record.diagnosis}</p>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Tratamiento</h4>
                          <p className="text-gray-700">{record.treatment}</p>
                        </div>

                        {record.medications && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Medicamentos</h4>
                            <p className="text-gray-700">{record.medications}</p>
                          </div>
                        )}

                        {record.observations && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Observaciones</h4>
                            <p className="text-gray-700">{record.observations}</p>
                          </div>
                        )}

                        {record.follow_up_required && (
                          <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
                            <Clock className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm text-yellow-800">
                              Seguimiento requerido: {new Date(record.follow_up_date).toLocaleDateString('es-ES')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="card text-center py-16">
              <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Seleccione un Paciente</h3>
              <p className="text-gray-600">Para ver el historial médico, seleccione un paciente de la lista</p>
            </div>
          )}
        </div>
      </div>

      {/* New Record Modal */}
      {showRecordForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Nuevo Registro Médico</h2>
                <button
                  onClick={() => setShowRecordForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Diagnóstico *
                  </label>
                  <textarea
                    name="diagnosis"
                    value={formData.diagnosis}
                    onChange={handleChange}
                    rows={3}
                    className="input-field"
                    placeholder="Describa el diagnóstico del paciente"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tratamiento *
                  </label>
                  <textarea
                    name="treatment"
                    value={formData.treatment}
                    onChange={handleChange}
                    rows={3}
                    className="input-field"
                    placeholder="Describa el tratamiento a seguir"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medicamentos
                  </label>
                  <textarea
                    name="medications"
                    value={formData.medications}
                    onChange={handleChange}
                    rows={2}
                    className="input-field"
                    placeholder="Medicamentos recetados"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Observaciones
                  </label>
                  <textarea
                    name="observations"
                    value={formData.observations}
                    onChange={handleChange}
                    rows={2}
                    className="input-field"
                    placeholder="Observaciones adicionales"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="follow_up_required"
                        checked={formData.follow_up_required}
                        onChange={handleChange}
                        className="rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Requiere seguimiento
                      </span>
                    </label>
                  </div>

                  {formData.follow_up_required && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de seguimiento
                      </label>
                      <input
                        type="date"
                        name="follow_up_date"
                        value={formData.follow_up_date}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado del registro
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="active">Activo</option>
                    <option value="completed">Completado</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex-1"
                  >
                    {loading ? 'Guardando...' : 'Guardar Registro'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRecordForm(false)}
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

export default MedicalHistory;
