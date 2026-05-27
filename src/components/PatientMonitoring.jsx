import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import usePatients from '../hooks/usePatients';
import {
  Monitor,
  Heart,
  Activity,
  Thermometer,
  Wind,
  AlertTriangle,
  Users,
  Clock,
  TrendingUp,
  Bell,
  Eye
} from 'lucide-react';

const PatientMonitoring = () => {
  const { user, hasPermission } = useAuth();
  const { patients } = usePatients();
  const [vitalSigns, setVitalSigns] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasPermission('monitor_patients')) {
      return;
    }
    fetchMonitoringData();
    const interval = setInterval(fetchMonitoringData, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, [patients]);

  const fetchMonitoringData = async () => {
    try {
      // Usar pacientes del hook usePatients
      const patientsData = patients.map(patient => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`,
        room: patient.room || 'Sin asignar',
        status: Math.random() > 0.7 ? 'Estable' : Math.random() > 0.4 ? 'Monitoreo' : 'Crítico',
        lastUpdate: new Date().toLocaleTimeString('es-ES')
      }));

      // Simulate vital signs for each patient with realistic data
      const vitalSignsData = {};
      const simulatedAlerts = [];
      
      patientsData.forEach((patient, index) => {
        // Generate more realistic vital signs with some variations
        const heartRate = Math.floor(Math.random() * 60) + 50; // 50-110
        const systolic = Math.floor(Math.random() * 50) + 90; // 90-140
        const diastolic = Math.floor(Math.random() * 30) + 50; // 50-80
        const temperature = (Math.random() * 3 + 36).toFixed(1); // 36-39
        const oxygen = Math.floor(Math.random() * 15) + 85; // 85-100
        const respiratory = Math.floor(Math.random() * 8) + 10; // 10-18
        
        vitalSignsData[patient.id] = {
          heartRate,
          bloodPressure: `${systolic}/${diastolic}`,
          temperature,
          oxygen,
          respiratory
        };

        // Generate alerts based on abnormal vital signs
        if (heartRate > 100) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'critical',
            message: `Frecuencia cardíaca elevada: ${heartRate} lpm`,
            time: 'Hace 2 min',
            vital: 'heartRate',
            value: heartRate
          });
        } else if (heartRate < 60) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'warning',
            message: `Frecuencia cardíaca baja: ${heartRate} lpm`,
            time: 'Hace 3 min',
            vital: 'heartRate',
            value: heartRate
          });
        }

        if (parseFloat(temperature) > 38.5) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'critical',
            message: `Fiebre alta: ${temperature}°C`,
            time: 'Hace 1 min',
            vital: 'temperature',
            value: temperature
          });
        } else if (parseFloat(temperature) > 37.5) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'warning',
            message: `Temperatura elevada: ${temperature}°C`,
            time: 'Hace 4 min',
            vital: 'temperature',
            value: temperature
          });
        }

        if (oxygen < 90) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'critical',
            message: `Saturación de oxígeno baja: ${oxygen}%`,
            time: 'Hace 1 min',
            vital: 'oxygen',
            value: oxygen
          });
        } else if (oxygen < 95) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'warning',
            message: `Saturación de oxígeno reducida: ${oxygen}%`,
            time: 'Hace 5 min',
            vital: 'oxygen',
            value: oxygen
          });
        }

        if (systolic > 140 || diastolic > 90) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'warning',
            message: `Presión arterial elevada: ${systolic}/${diastolic}`,
            time: 'Hace 3 min',
            vital: 'bloodPressure',
            value: `${systolic}/${diastolic}`
          });
        }

        // Add some general alerts for variety
        if (index === 0 && Math.random() > 0.5) {
          simulatedAlerts.push({
            id: simulatedAlerts.length + 1,
            patient_id: patient.id,
            patient_name: patient.name,
            type: 'info',
            message: 'Requiere evaluación médica',
            time: 'Hace 10 min',
            vital: 'general',
            value: null
          });
        }
      });

      // Sort alerts by severity and time
      simulatedAlerts.sort((a, b) => {
        const severityOrder = { critical: 0, warning: 1, info: 2 };
        if (severityOrder[a.type] !== severityOrder[b.type]) {
          return severityOrder[a.type] - severityOrder[b.type];
        }
        return 0;
      });

      setVitalSigns(vitalSignsData);
      setAlerts(simulatedAlerts.slice(0, 8)); // Limit to 8 most recent alerts

    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Estable': return 'bg-green-100 text-green-800';
      case 'Monitoreo': return 'bg-yellow-100 text-yellow-800';
      case 'Crítico': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  if (!hasPermission('monitor_patients')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para monitorear pacientes</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando monitoreo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monitoreo de Pacientes</h1>
          <p className="text-gray-600">Vigilancia en tiempo real de signos vitales</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm">
            <Monitor className="w-4 h-4" />
            {patients.length} Pacientes
          </div>
          <button className="btn-secondary flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Alertas
          </button>
        </div>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-900">Alertas Activas</h3>
          {alerts.map((alert) => (
            <div key={alert.id} className={`p-3 rounded-lg border ${getAlertColor(alert.type)}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5" />
                  <div>
                    <p className="font-medium">{alert.patient}</p>
                    <p className="text-sm">{alert.message}</p>
                  </div>
                </div>
                <span className="text-sm">{alert.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grid de Pacientes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.map((patient) => {
          const vitals = vitalSigns[patient.id] || {};
          return (
            <div key={patient.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                  <p className="text-sm text-gray-600">{patient.room}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(patient.status)}`}>
                  {patient.status}
                </span>
              </div>

              {/* Signos Vitales */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 p-2 bg-red-50 rounded">
                    <Heart className="w-4 h-4 text-red-600" />
                    <div>
                      <p className="text-xs text-gray-600">FC</p>
                      <p className="font-semibold">{vitals.heartRate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">PA</p>
                      <p className="font-semibold text-sm">{vitals.bloodPressure}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-orange-50 rounded">
                    <Thermometer className="w-4 h-4 text-orange-600" />
                    <div>
                      <p className="text-xs text-gray-600">Temp</p>
                      <p className="font-semibold">{vitals.temperature}°</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-cyan-50 rounded">
                    <Wind className="w-4 h-4 text-cyan-600" />
                    <div>
                      <p className="text-xs text-gray-600">SatO2</p>
                      <p className="font-semibold">{vitals.oxygen}%</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Última actualización: {patient.lastUpdate}
                  </span>
                  <button 
                    onClick={() => setSelectedPatient(patient)}
                    className="btn-secondary text-xs px-3 py-1 flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    Ver Detalles
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Detalles del Paciente */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Detalles de {selectedPatient.name}
                </h2>
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                {/* Información General */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Información General</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Habitación</p>
                      <p className="font-medium">{selectedPatient.room}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Estado</p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedPatient.status)}`}>
                        {selectedPatient.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Signos Vitales Detallados */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Signos Vitales</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(vitalSigns[selectedPatient.id] || {}).map(([key, value]) => (
                      <div key={key} className="p-3 bg-gray-50 rounded">
                        <p className="text-sm text-gray-600 capitalize">
                          {key === 'heartRate' ? 'Frecuencia Cardíaca' :
                           key === 'bloodPressure' ? 'Presión Arterial' :
                           key === 'temperature' ? 'Temperatura' :
                           key === 'oxygen' ? 'Saturación de Oxígeno' :
                           'Frecuencia Respiratoria'}
                        </p>
                        <p className="font-semibold text-lg">
                          {key === 'temperature' ? `${value}°C` :
                           key === 'bloodPressure' ? value :
                           key === 'oxygen' ? `${value}%` :
                           key === 'heartRate' ? `${value} lpm` :
                           `${value} rpm`}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex gap-4">
                  <button className="btn-primary flex-1">Actualizar Signos</button>
                  <button className="btn-secondary flex-1">Ver Historial</button>
                  <button className="btn-secondary flex-1">Generar Alerta</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientMonitoring;
