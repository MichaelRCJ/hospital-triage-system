import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import usePatients from '../hooks/usePatients';
import axios from 'axios';
import {
  Activity,
  Heart,
  Thermometer,
  Gauge,
  Wind,
  Clock,
  AlertTriangle,
  CheckCircle,
  Brain,
  TrendingUp,
  User,
  Stethoscope
} from 'lucide-react';

const TriageSystem = () => {
  const { user, hasPermission } = useAuth();
  const { patients: allPatients, addPatient, updatePatient } = usePatients();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    chief_complaint: '',
    pain_level: 0,
    temperature: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    respiratory_rate: '',
    oxygen_saturation: '',
    notes: '',
    assigned_doctor: ''
  });
  const [triageResult, setTriageResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [recentAssessments, setRecentAssessments] = useState([]);
  const [patients, setPatients] = useState([]);

  // Verificar permisos para acceder al sistema de triage (solo enfermeros pueden realizar triage)
  if (!hasPermission('perform_triage')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para acceder al sistema de triaje</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchPatients();
    fetchRecentAssessments();
  }, [allPatients]);

  const fetchPatients = async () => {
    try {
      // Usar pacientes del hook usePatients
      const formattedPatients = allPatients.map(patient => ({
        id: patient.id,
        first_name: patient.first_name,
        last_name: patient.last_name,
        ci: patient.ci,
        room: patient.room || 'Sin asignar',
        assigned_doctor: patient.assigned_doctor || 'Sin asignar',
        triage_level: patient.triage_level || 'pending',
        chief_complaint: patient.chief_complaint || 'Pendiente de evaluación',
        allergies: patient.allergies || 'Ninguna conocida'
      }));
      setPatients(formattedPatients);
    } catch (error) {
      setError('Error al cargar pacientes');
    }
  };

  const fetchRecentAssessments = async () => {
    // Simulated data - in real app would come from API
    setRecentAssessments([
      {
        id: 1,
        patient_name: 'Juan Pérez',
        triage_level: 'high',
        assessment_date: new Date(Date.now() - 30 * 60000),
        ai_confidence: 0.85
      },
      {
        id: 2,
        patient_name: 'María García',
        triage_level: 'medium',
        assessment_date: new Date(Date.now() - 45 * 60000),
        ai_confidence: 0.75
      },
      {
        id: 3,
        patient_name: 'Carlos López',
        triage_level: 'low',
        assessment_date: new Date(Date.now() - 60 * 60000),
        ai_confidence: 0.65
      }
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) {
      setError('Por favor seleccione un paciente');
      return;
    }

    // Validar campos requeridos
    if (!formData.chief_complaint.trim()) {
      setError('Por favor ingrese el motivo de consulta');
      return;
    }

    if (!formData.assigned_doctor.trim()) {
      setError('Por favor seleccione un médico asignado');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Si es un paciente nuevo (sin ID), registrarlo primero
      // Pero verificar si ya existe por CI para evitar duplicados
      if (!selectedPatient.id) {
        // Buscar paciente existente por CI
        const existingPatient = allPatients.find(p => p.ci === selectedPatient.ci);
        
        if (existingPatient) {
          // Si existe, actualizarlo en lugar de crear duplicado
          selectedPatient.id = existingPatient.id;
          selectedPatient.first_name = existingPatient.first_name;
          selectedPatient.last_name = existingPatient.last_name;
          console.log('Paciente existente encontrado por CI, actualizando en lugar de crear nuevo');
        } else {
        // Debug: Mostrar información del médico asignado
        console.log('=== DEPURACIÓN DE MÉDICO ASIGNADO ===');
        console.log('Valor de formData.assigned_doctor:', formData.assigned_doctor);
        console.log('Tipo de dato:', typeof formData.assigned_doctor);
        console.log('Longitud del string:', formData.assigned_doctor?.length);
        console.log('Usuario actual (enfermero):', user?.name);
        console.log('Comparación con "Dr. Juan Pérez":', formData.assigned_doctor === 'Dr. Juan Pérez');
        console.log('=====================================');
        
        const newPatient = addPatient({
          first_name: selectedPatient.first_name,
          last_name: selectedPatient.last_name,
          ci: selectedPatient.ci,
          room: `Sala ${Math.floor(Math.random() * 5) + 1}`,
          registered_by: user?.name || 'Enfermero',
          assigned_doctor: formData.assigned_doctor,
          triage_level: 'pending',
          chief_complaint: formData.chief_complaint,
          allergies: selectedPatient.allergies || 'Ninguna conocida'
        });
        
        console.log('Paciente guardado con ID:', newPatient.id);
        console.log('Médico asignado guardado:', newPatient.assigned_doctor);
        
        selectedPatient.id = newPatient.id;
        }
      } else {
        // Si es un paciente existente, actualizar con el médico seleccionado
        updatePatient(selectedPatient.id, {
          assigned_doctor: formData.assigned_doctor
        });
        
        selectedPatient.assigned_doctor = formData.assigned_doctor;
      }

      // Calcular nivel de triage basado en los datos
      let triageLevel = 'low';
      let triageScore = 0;
      
      // Evaluar nivel de dolor
      if (formData.pain_level >= 8) triageScore += 3;
      else if (formData.pain_level >= 5) triageScore += 2;
      else if (formData.pain_level >= 3) triageScore += 1;
      
      // Evaluar temperatura
      if (formData.temperature && parseFloat(formData.temperature) > 39) triageScore += 2;
      else if (formData.temperature && parseFloat(formData.temperature) > 38) triageScore += 1;
      
      // Evaluar presión arterial
      if (formData.blood_pressure_systolic && parseInt(formData.blood_pressure_systolic) > 160) triageScore += 2;
      else if (formData.blood_pressure_systolic && parseInt(formData.blood_pressure_systolic) > 140) triageScore += 1;
      
      // Evaluar saturación de oxígeno
      if (formData.oxygen_saturation && parseInt(formData.oxygen_saturation) < 90) triageScore += 3;
      else if (formData.oxygen_saturation && parseInt(formData.oxygen_saturation) < 95) triageScore += 1;
      
      // Determinar nivel de triage
      if (triageScore >= 6) triageLevel = 'critical';
      else if (triageScore >= 4) triageLevel = 'high';
      else if (triageScore >= 2) triageLevel = 'medium';
      
      // Debug: Mostrar nivel de triage calculado
      console.log('Nivel de triage calculado:', triageLevel);
      console.log('Puntaje de triage:', triageScore);
      
      // Actualizar el paciente con el nivel de triage
      const updatedPatient = {
        ...selectedPatient,
        triage_level: triageLevel,
        assigned_doctor: selectedPatient.assigned_doctor,
        chief_complaint: formData.chief_complaint,
        last_triage_date: new Date().toISOString(),
        triage_vitals: {
          pain_level: formData.pain_level,
          temperature: formData.temperature,
          blood_pressure_systolic: formData.blood_pressure_systolic,
          blood_pressure_diastolic: formData.blood_pressure_diastolic,
          heart_rate: formData.heart_rate,
          respiratory_rate: formData.respiratory_rate,
          oxygen_saturation: formData.oxygen_saturation,
          notes: formData.notes
        }
      };
      
      // Actualizar paciente en el hook
      console.log('Actualizando paciente con ID:', selectedPatient.id);
      console.log('Datos actualizados:', updatedPatient);
      
      updatePatient(selectedPatient.id, updatedPatient);
      
      // Debug: Verificar que el paciente fue actualizado
      console.log('Paciente actualizado con nivel de triage:', triageLevel);
      
      // Crear resultado de triage
      const triageResult = {
        patient_id: selectedPatient.id,
        patient_name: `${selectedPatient.first_name} ${selectedPatient.last_name}`,
        triage_level: triageLevel,
        triage_score: triageScore,
        assessment_date: new Date().toISOString(),
        assessed_by: user?.name || 'Enfermero',
        assigned_doctor: selectedPatient.assigned_doctor,
        vitals: {
          pain_level: formData.pain_level,
          temperature: formData.temperature,
          blood_pressure: `${formData.blood_pressure_systolic}/${formData.blood_pressure_diastolic}`,
          heart_rate: formData.heart_rate,
          respiratory_rate: formData.respiratory_rate,
          oxygen_saturation: formData.oxygen_saturation
        },
        chief_complaint: formData.chief_complaint,
        notes: formData.notes,
        recommendation: getTriageRecommendation(triageLevel)
      };
      
      setTriageResult(triageResult);
      
      // Generar alerta crítica si el nivel de dolor es 10 o el triage es crítico
      if (formData.pain_level === 10 || triageLevel === 'critical') {
        const criticalAlert = {
          id: Date.now(),
          patient_id: selectedPatient.id,
          patient_name: `${selectedPatient.first_name} ${selectedPatient.last_name}`,
          type: 'critical',
          message: `🚨 ALERTA CRÍTICA - Paciente con triage nivel ${formData.pain_level}/10`,
          details: {
            pain_level: formData.pain_level,
            triage_level: triageLevel,
            temperature: formData.temperature,
            blood_pressure: `${formData.blood_pressure_systolic}/${formData.blood_pressure_diastolic}`,
            heart_rate: formData.heart_rate,
            oxygen_saturation: formData.oxygen_saturation,
            assigned_doctor: selectedPatient.assigned_doctor,
            chief_complaint: formData.chief_complaint,
            assessment_time: new Date().toISOString(),
            assessed_by: user?.name || 'Enfermero'
          },
          action_required: 'Atención médica inmediata requerida',
          timestamp: new Date().toISOString(),
          is_read: false
        };
        
        // Guardar alerta en localStorage para que sea visible en todo el sistema
        const existingAlerts = JSON.parse(localStorage.getItem('criticalAlerts') || '[]');
        existingAlerts.unshift(criticalAlert);
        localStorage.setItem('criticalAlerts', JSON.stringify(existingAlerts));
        
        // Mostrar notificación especial
        setSuccess(`🚨 ALERTA CRÍTICA GENERADA - ${selectedPatient.first_name} ${selectedPatient.last_name} requiere atención inmediata`);
      } else {
        setSuccess(`✓ Paciente evaluado exitosamente - Nivel de triage: ${getTriageLabel(triageLevel)}`);
      }
      
      // Reset form
      setFormData({
        chief_complaint: '',
        pain_level: 0,
        temperature: '',
        blood_pressure_systolic: '',
        blood_pressure_diastolic: '',
        heart_rate: '',
        respiratory_rate: '',
        oxygen_saturation: '',
        notes: '',
        assigned_doctor: ''
      });
      setSelectedPatient(null);
      fetchRecentAssessments();
      fetchPatients(); // Recargar lista de pacientes para que aparezcan los actualizados
    } catch (error) {
      console.error('Error detallado al guardar triage:', error);
      setError(`Error al guardar triage: ${error.message || 'Error desconocido'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getTriageLabel = (level) => {
    switch (level) {
      case 'critical': return 'Crítico';
      case 'high': return 'Alto';
      case 'medium': return 'Medio';
      case 'low': return 'Bajo';
      default: return 'Sin clasificar';
    }
  };

  const getTriageRecommendation = (level) => {
    switch (level) {
      case 'critical':
        return 'Atención inmediata en sala de emergencias. Monitoreo constante de signos vitales.';
      case 'high':
        return 'Atención prioritaria. Evaluar en menos de 15 minutos. Monitoreo frecuente.';
      case 'medium':
        return 'Atención en orden de llegada. Evaluar en menos de 30 minutos.';
      case 'low':
        return 'Atención no urgente. Evaluar cuando sea posible.';
      default:
        return 'Realizar evaluación completa para determinar prioridad.';
    }
  };

  const getTriageColor = (level) => {
    switch (level) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sistema Inteligente de Triage</h1>
          <p className="text-gray-600">Evaluación automatizada con sistema experto</p>
        </div>
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-blue-600" />
          <span className="text-sm text-gray-600">IA Activa</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Triage Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Nueva Evaluación de Triage</h2>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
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
              {/* Patient Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paciente *
                </label>
                <select
                  value={selectedPatient?.id || ''}
                  onChange={(e) => {
                    const patient = allPatients.find(p => p.id === parseInt(e.target.value));
                    setSelectedPatient(patient);
                  }}
                  className="input-field"
                  required
                >
                  <option value="">Seleccione un paciente</option>
                  {allPatients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name} - {patient.ci}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chief Complaint */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo de Consulta *
                </label>
                <textarea
                  name="chief_complaint"
                  value={formData.chief_complaint}
                  onChange={handleChange}
                  rows={3}
                  className="input-field"
                  placeholder="Describa el síntoma principal o motivo de consulta"
                  required
                />
              </div>

              {/* Pain Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nivel de Dolor (0-10)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.pain_level}
                    onChange={(e) => setFormData({...formData, pain_level: parseInt(e.target.value)})}
                    className="flex-1"
                  />
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <span className="text-lg font-bold text-red-600">{formData.pain_level}</span>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Sin dolor</span>
                  <span>Dolor moderado</span>
                  <span>Dolor severo</span>
                </div>
              </div>

              {/* Vital Signs */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-4">Signos Vitales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Thermometer className="inline w-4 h-4 mr-1" />
                      Temperatura (°C)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="temperature"
                      value={formData.temperature}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="36.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Heart className="inline w-4 h-4 mr-1" />
                      Frecuencia Cardíaca (lpm)
                    </label>
                    <input
                      type="number"
                      name="heart_rate"
                      value={formData.heart_rate}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="80"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Gauge className="inline w-4 h-4 mr-1" />
                      Presión Arterial (mmHg)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        name="blood_pressure_systolic"
                        value={formData.blood_pressure_systolic}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="120"
                      />
                      <span className="self-center">/</span>
                      <input
                        type="number"
                        name="blood_pressure_diastolic"
                        value={formData.blood_pressure_diastolic}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="80"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Wind className="inline w-4 h-4 mr-1" />
                      Frecuencia Respiratoria (rpm)
                    </label>
                    <input
                      type="number"
                      name="respiratory_rate"
                      value={formData.respiratory_rate}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="16"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Activity className="inline w-4 h-4 mr-1" />
                      Saturación de Oxígeno (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="oxygen_saturation"
                      value={formData.oxygen_saturation}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="98"
                    />
                  </div>
                </div>
              </div>

              {/* Assigned Doctor Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Médico Asignado *
                </label>
                <select
                  name="assigned_doctor"
                  value={formData.assigned_doctor}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Seleccionar médico</option>
                  <option value="Dr. Juan Pérez">Dr. Juan Pérez - Medicina General</option>
                  <option value="Dra. Ana Martínez">Dra. Ana Martínez - Especialista</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas Adicionales
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="input-field"
                  placeholder="Observaciones adicionales sobre el paciente"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed w-full"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Evaluando...
                  </>
                ) : (
                  <>
                    <Brain className="inline w-4 h-4 mr-2" />
                    Realizar Evaluación de Triage
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* AI Result */}
          {triageResult && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resultado de Evaluación</h3>
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border ${getTriageColor(triageResult.triage_level)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Nivel de Urgencia</span>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <p className="text-2xl font-bold">{getTriageLabel(triageResult.triage_level)}</p>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-blue-900">Confianza IA</span>
                    <Brain className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-blue-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${triageResult.ai_confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-blue-900">
                      {Math.round(triageResult.ai_confidence * 100)}%
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Recomendación IA</h4>
                  <p className="text-sm text-gray-600">{triageResult.ai_recommendation}</p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Assessments */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Evaluaciones Recientes</h3>
            <div className="space-y-3">
              {recentAssessments.map((assessment) => (
                <div key={assessment.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="font-medium text-gray-900">{assessment.patient_name}</span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getTriageColor(assessment.triage_level)}`}>
                      {getTriageLabel(assessment.triage_level)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(assessment.assessment_date).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Brain className="w-3 h-3" />
                      {Math.round(assessment.ai_confidence * 100)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expert Rules Info */}
          <div className="card bg-blue-50 border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Sistema Experto</h3>
            <div className="space-y-2 text-sm text-blue-800">
              <p>• Reglas basadas en protocolos médicos</p>
              <p>• Análisis de signos vitales y síntomas</p>
              <p>• Clasificación automática de urgencia</p>
              <p>• Recomendaciones de priorización</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TriageSystem;
