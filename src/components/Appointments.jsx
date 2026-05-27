import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import usePatients from '../hooks/usePatients';
import {
  Calendar,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Phone,
  Mail,
  FileText,
  Video
} from 'lucide-react';
import Notification from './Notification';

const Appointments = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  const { patients: registeredPatients } = usePatients();
  
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    date: '',
    time: '',
    duration: '30',
    type: 'consulta',
    notes: '',
    is_virtual: false,
    meeting_link: ''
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
      assigned_doctor: patient.assigned_doctor,
      triage_level: patient.triage_level
    }));
  };

  useEffect(() => {
    if (!hasPermission('manage_appointments')) {
      return;
    }
    fetchAppointments();
  }, [registeredPatients]);

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, filterStatus, filterDate]);

  const fetchAppointments = async () => {
    try {
      // Simulated appointments data
      const simulatedAppointments = [
        {
          id: 1,
          patient_id: 1,
          patient_name: 'Juan Pérez',
          patient_phone: '+1234567890',
          date: new Date().toISOString().split('T')[0],
          time: '09:00',
          duration: 30,
          type: 'consulta',
          status: 'scheduled',
          notes: 'Seguimiento post-operatorio',
          is_virtual: false,
          created_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 2,
          patient_id: 2,
          patient_name: 'María García',
          patient_phone: '+1234567891',
          date: new Date().toISOString().split('T')[0],
          time: '10:30',
          duration: 45,
          type: 'consulta',
          status: 'in_progress',
          notes: 'Primera consulta',
          is_virtual: true,
          meeting_link: 'https://meet.jit.si/consulta-maria-garcia',
          created_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 3,
          patient_id: 3,
          patient_name: 'Carlos López',
          patient_phone: '+1234567892',
          date: new Date().toISOString().split('T')[0],
          time: '14:00',
          duration: 30,
          type: 'seguimiento',
          status: 'completed',
          notes: 'Control de presión arterial',
          is_virtual: false,
          created_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 4,
          patient_id: 4,
          patient_name: 'Ana Martínez',
          patient_phone: '+1234567893',
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          time: '11:00',
          duration: 60,
          type: 'valoración',
          status: 'scheduled',
          notes: 'Evaluación neurológica completa',
          is_virtual: true,
          meeting_link: 'https://meet.jit.si/valoracion-ana-martinez',
          created_by: user?.name || 'Dr. Sistema'
        },
        {
          id: 5,
          patient_id: 5,
          patient_name: 'Roberto Díaz',
          patient_phone: '+1234567894',
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          time: '15:30',
          duration: 30,
          type: 'consulta',
          status: 'cancelled',
          notes: 'Cancelada por paciente',
          is_virtual: false,
          created_by: user?.name || 'Dr. Sistema'
        }
      ];

      setAppointments(simulatedAppointments);
    } catch (error) {
      showError('Error al cargar citas');
    } finally {
      setLoading(false);
    }
  };

  
  const filterAppointments = () => {
    let filtered = [...appointments];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(apt => apt.status === filterStatus);
    }

    // Filter by date
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(apt => apt.date === today);
        break;
      case 'week':
        const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        filtered = filtered.filter(apt => apt.date <= weekFromNow);
        break;
      case 'month':
        const monthFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        filtered = filtered.filter(apt => apt.date <= monthFromNow);
        break;
    }

    setFilteredAppointments(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id == formData.patient_id);
      const newAppointment = {
        id: appointments.length + 1,
        patient_id: formData.patient_id,
        patient_name: patient?.name || 'Paciente',
        patient_phone: patient?.phone || '',
        date: formData.date,
        time: formData.time,
        duration: parseInt(formData.duration),
        type: formData.type,
        status: 'scheduled',
        notes: formData.notes,
        is_virtual: formData.is_virtual,
        meeting_link: formData.is_virtual ? `https://meet.jit.si/consulta-${patient?.name?.replace(/\s/g, '-').toLowerCase()}` : '',
        created_by: user?.name || 'Dr. Sistema'
      };

      setAppointments(prev => [...prev, newAppointment]);
      showSuccess(`✓ Cita agendada para ${patient?.name || 'Paciente'} - ${formData.date} ${formData.time}`);
      setShowForm(false);
      resetForm();
    } catch (error) {
      showError('Error al agendar cita');
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const appointment = appointments.find(apt => apt.id === appointmentId);
      setAppointments(prev => prev.map(apt => 
        apt.id === appointmentId ? { ...apt, status: newStatus } : apt
      ));
      
      const statusMessages = {
        'completed': `✓ Cita completada con ${appointment?.patient_name || 'paciente'}`,
        'cancelled': `✓ Cita cancelada para ${appointment?.patient_name || 'paciente'}`,
        'in_progress': `✓ Cita iniciada con ${appointment?.patient_name || 'paciente'}`
      };
      
      showSuccess(statusMessages[newStatus] || 'Estado actualizado');
    } catch (error) {
      showError('Error al actualizar estado de la cita');
    }
  };

  const deleteAppointment = async (appointmentId) => {
    try {
      setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
      showSuccess('Cita eliminada exitosamente');
    } catch (error) {
      showError('Error al eliminar cita');
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      date: '',
      time: '',
      duration: '30',
      type: 'consulta',
      notes: '',
      is_virtual: false,
      meeting_link: ''
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'scheduled': return <Calendar className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  if (!hasPermission('manage_appointments')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para gestionar citas</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Citas y Consultas</h1>
          <p className="text-gray-600">Gestión de citas médicas y consultas virtuales</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Cita
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{filteredAppointments.length}</p>
              <p className="text-sm text-gray-600">Total Citas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredAppointments.filter(a => a.status === 'in_progress').length}
              </p>
              <p className="text-sm text-gray-600">En Progreso</p>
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
                {filteredAppointments.filter(a => a.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">Completadas</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredAppointments.filter(a => a.is_virtual).length}
              </p>
              <p className="text-sm text-gray-600">Virtuales</p>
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
              placeholder="Buscar citas..."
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
              <option value="scheduled">Programadas</option>
              <option value="in_progress">En progreso</option>
              <option value="completed">Completadas</option>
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
              <option value="week">Esta semana</option>
              <option value="month">Este mes</option>
              <option value="all">Todas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="card">
        <div className="space-y-3">
          {filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    {getStatusIcon(appointment.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{appointment.patient_name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(appointment.status)}`}>
                        {appointment.status === 'scheduled' ? 'Programada' :
                         appointment.status === 'in_progress' ? 'En progreso' :
                         appointment.status === 'completed' ? 'Completada' : 'Cancelada'}
                      </span>
                      {appointment.is_virtual && (
                        <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          Virtual
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(appointment.date).toLocaleDateString('es-ES')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {appointment.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {appointment.duration} min
                      </span>
                      <span className="capitalize">{appointment.type}</span>
                    </div>
                    {appointment.notes && (
                      <p className="text-sm text-gray-600 mt-2">Nota: {appointment.notes}</p>
                    )}
                    {appointment.is_virtual && appointment.meeting_link && (
                      <div className="flex items-center gap-2 mt-2">
                        <Video className="w-3 h-3 text-purple-600" />
                        <a 
                          href={appointment.meeting_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-purple-600 hover:text-purple-800 underline"
                        >
                          Unirse a la videollamada
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedAppointment(appointment)}
                      className="btn-secondary text-xs px-3 py-1"
                    >
                      <FileText className="w-3 h-3" />
                    </button>
                    {appointment.status === 'scheduled' && (
                      <>
                        <button
                          onClick={() => updateAppointmentStatus(appointment.id, 'in_progress')}
                          className="btn-secondary text-xs px-3 py-1"
                        >
                          Iniciar
                        </button>
                        <button
                          onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                          className="btn-secondary text-xs px-3 py-1 text-red-600"
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                    {appointment.status === 'in_progress' && (
                      <button
                        onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                        className="btn-secondary text-xs px-3 py-1"
                      >
                        Completar
                      </button>
                    )}
                    <button
                      onClick={() => deleteAppointment(appointment.id)}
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
      </div>

      {/* New Appointment Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Agendar Nueva Cita</h2>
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
                      Tipo de Consulta *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      className="input-field"
                      required
                    >
                      <option value="consulta">Consulta General</option>
                      <option value="seguimiento">Seguimiento</option>
                      <option value="valoración">Valoración</option>
                      <option value="urgencia">Urgencia</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha *
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hora *
                    </label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duración (minutos)
                    </label>
                    <select
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="input-field"
                    >
                      <option value="15">15 minutos</option>
                      <option value="30">30 minutos</option>
                      <option value="45">45 minutos</option>
                      <option value="60">60 minutos</option>
                      <option value="90">90 minutos</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        id="is_virtual"
                        checked={formData.is_virtual}
                        onChange={(e) => setFormData({...formData, is_virtual: e.target.checked})}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <label htmlFor="is_virtual" className="flex items-center gap-2 cursor-pointer">
                        <Video className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-gray-700">Consulta virtual</span>
                      </label>
                    </div>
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
                    placeholder="Notas sobre la consulta..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Agendar Cita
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

export default Appointments;
