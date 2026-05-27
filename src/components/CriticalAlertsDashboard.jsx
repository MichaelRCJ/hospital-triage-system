import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, Clock, User, Activity, Heart, Thermometer, Droplets, Wind, Stethoscope, CheckCircle, XCircle } from 'lucide-react';

const CriticalAlertsDashboard = () => {
  const { user } = useAuth();
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCriticalAlerts();
    // Actualizar alertas cada 30 segundos
    const interval = setInterval(fetchCriticalAlerts, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchCriticalAlerts = () => {
    try {
      const alerts = JSON.parse(localStorage.getItem('criticalAlerts') || '[]');
      
      // Filtrar alertas según el rol del usuario
      let filteredAlerts = alerts;
      
      if (user?.role === 'doctor') {
        // Los médicos solo ven alertas de pacientes asignados a ellos
        filteredAlerts = alerts.filter(alert => 
          alert.details.assigned_doctor === user.name
        );
      } else if (user?.role === 'nurse') {
        // Los enfermeros no ven alertas críticas (solo médicos y administradores)
        filteredAlerts = [];
      }
      // Los administradores ven todas las alertas
      
      setCriticalAlerts(filteredAlerts);
    } catch (error) {
      console.error('Error fetching critical alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (alertId) => {
    try {
      const alerts = JSON.parse(localStorage.getItem('criticalAlerts') || '[]');
      const updatedAlerts = alerts.map(alert => 
        alert.id === alertId ? { ...alert, is_read: true } : alert
      );
      localStorage.setItem('criticalAlerts', JSON.stringify(updatedAlerts));
      setCriticalAlerts(updatedAlerts);
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const dismissAlert = (alertId) => {
    try {
      const alerts = JSON.parse(localStorage.getItem('criticalAlerts') || '[]');
      const updatedAlerts = alerts.filter(alert => alert.id !== alertId);
      localStorage.setItem('criticalAlerts', JSON.stringify(updatedAlerts));
      setCriticalAlerts(updatedAlerts);
    } catch (error) {
      console.error('Error dismissing alert:', error);
    }
  };

  const getAlertColor = (alert) => {
    if (alert.details.pain_level === 10) return 'border-red-500 bg-red-50';
    if (alert.details.triage_level === 'critical') return 'border-orange-500 bg-orange-50';
    return 'border-red-400 bg-red-50';
  };

  const getVitalIcon = (vital) => {
    switch (vital) {
      case 'heart_rate': return <Heart className="w-4 h-4 text-red-600" />;
      case 'temperature': return <Thermometer className="w-4 h-4 text-orange-600" />;
      case 'oxygen_saturation': return <Droplets className="w-4 h-4 text-blue-600" />;
      case 'blood_pressure': return <Activity className="w-4 h-4 text-purple-600" />;
      default: return <Stethoscope className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Ahora mismo';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffMins < 1440) return `Hace ${Math.floor(diffMins / 60)} horas`;
    return `Hace ${Math.floor(diffMins / 1440)} días`;
  };

  const getUnreadCount = () => criticalAlerts.filter(alert => !alert.is_read).length;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          <h2 className="text-xl font-bold text-gray-900">Alertas Críticas</h2>
          {getUnreadCount() > 0 && (
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
              {getUnreadCount()} nuevas
            </span>
          )}
        </div>
        <button
          onClick={fetchCriticalAlerts}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          <Activity className="w-5 h-5" />
        </button>
      </div>

      {criticalAlerts.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          {user?.role === 'nurse' ? (
            <>
              <p className="text-gray-600">Las alertas críticas son visibles solo para médicos y administradores</p>
              <p className="text-sm text-gray-500 mt-1">Contacte al médico asignado si necesita información sobre pacientes críticos</p>
            </>
          ) : user?.role === 'doctor' ? (
            <>
              <p className="text-gray-600">No tiene alertas críticas asignadas</p>
              <p className="text-sm text-gray-500 mt-1">Solo verá alertas de pacientes asignados a: {user.name}</p>
            </>
          ) : (
            <>
              <p className="text-gray-600">No hay alertas críticas activas</p>
              <p className="text-sm text-gray-500 mt-1">El sistema está funcionando normalmente</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {criticalAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`border-l-4 p-4 rounded-lg transition-all ${getAlertColor(alert)} ${
                !alert.is_read ? 'shadow-md' : 'opacity-75'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {!alert.is_read && (
                      <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                    )}
                    <h3 className="font-bold text-gray-900">{alert.message}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <User className="w-4 h-4" />
                    <span className="font-medium">{alert.patient_name}</span>
                    <span>•</span>
                    <Clock className="w-4 h-4" />
                    <span>{formatTime(alert.timestamp)}</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Dolor</p>
                        <p className="font-bold text-red-700">{alert.details.pain_level}/10</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-purple-600" />
                      <div>
                        <p className="text-xs text-gray-500">Triage</p>
                        <p className="font-bold text-purple-700 capitalize">{alert.details.triage_level}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-orange-600" />
                      <div>
                        <p className="text-xs text-gray-500">Temp</p>
                        <p className="font-bold text-orange-700">{alert.details.temperature}°C</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-500">SpO₂</p>
                        <p className="font-bold text-blue-700">{alert.details.oxygen_saturation}%</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white bg-opacity-70 rounded p-3 mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Motivo de consulta:</p>
                    <p className="text-sm text-gray-600">{alert.details.chief_complaint}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-600">
                        Dr. {alert.details.assigned_doctor} • Evaluado por {alert.details.assessed_by}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {!alert.is_read && (
                        <button
                          onClick={() => markAsRead(alert.id)}
                          className="flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                        >
                          <CheckCircle className="w-3 h-3" />
                          Marcar leído
                        </button>
                      )}
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="flex items-center gap-1 text-xs bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700 transition-colors"
                      >
                        <XCircle className="w-3 h-3" />
                        Descartar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CriticalAlertsDashboard;
