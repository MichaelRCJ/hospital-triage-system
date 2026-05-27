import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  Settings,
  Database,
  Shield,
  Bell,
  Globe,
  Clock,
  Users,
  FileText,
  Save,
  RefreshCw
} from 'lucide-react';
import Notification from './Notification';

const SystemSettings = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  
  const [settings, setSettings] = useState({
    hospital: {
      name: 'Hospital Regional',
      address: 'Calle Principal #123',
      phone: '+1234567890',
      email: 'info@hospital.com'
    },
    system: {
      timezone: 'America/Mexico_City',
      language: 'es',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h'
    },
    notifications: {
      emailAlerts: true,
      smsAlerts: false,
      pushNotifications: true,
      criticalAlertsOnly: false
    },
    security: {
      sessionTimeout: 30,
      passwordMinLength: 8,
      requireTwoFactor: false,
      maxLoginAttempts: 3
    },
    backup: {
      autoBackup: true,
      backupFrequency: 'daily',
      retentionDays: 30,
      backupLocation: 'local'
    }
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('hospital');

  useEffect(() => {
    if (!hasPermission('manage_settings')) {
      return;
    }
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      // Simulated API call
      console.log('Cargando configuración del sistema...');
    } catch (error) {
      showError('Error al cargar configuración');
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Simulated API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      showSuccess('Configuración guardada exitosamente');
    } catch (error) {
      showError('Error al guardar configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      // Reset to default values
      setSettings({
        hospital: {
          name: 'Hospital Regional',
          address: 'Calle Principal #123',
          phone: '+1234567890',
          email: 'info@hospital.com'
        },
        system: {
          timezone: 'America/Mexico_City',
          language: 'es',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h'
        },
        notifications: {
          emailAlerts: true,
          smsAlerts: false,
          pushNotifications: true,
          criticalAlertsOnly: false
        },
        security: {
          sessionTimeout: 30,
          passwordMinLength: 8,
          requireTwoFactor: false,
          maxLoginAttempts: 3
        },
        backup: {
          autoBackup: true,
          backupFrequency: 'daily',
          retentionDays: 30,
          backupLocation: 'local'
        }
      });
      showSuccess('Configuración restablecida a valores predeterminados');
    } catch (error) {
      showError('Error al restablecer configuración');
    }
  };

  const handleInputChange = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  if (!hasPermission('manage_settings')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para configurar el sistema</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'hospital', label: 'Hospital', icon: Database },
    { id: 'system', label: 'Sistema', icon: Globe },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'security', label: 'Seguridad', icon: Shield },
    { id: 'backup', label: 'Respaldo', icon: FileText }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configuración del Sistema</h1>
          <p className="text-gray-600">Ajustes y preferencias del sistema hospitalario</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Restablecer
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="card p-6">
        {activeTab === 'hospital' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Hospital</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Hospital
                </label>
                <input
                  type="text"
                  value={settings.hospital.name}
                  onChange={(e) => handleInputChange('hospital', 'name', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={settings.hospital.phone}
                  onChange={(e) => handleInputChange('hospital', 'phone', e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección
                </label>
                <input
                  type="text"
                  value={settings.hospital.address}
                  onChange={(e) => handleInputChange('hospital', 'address', e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={settings.hospital.email}
                  onChange={(e) => handleInputChange('hospital', 'email', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración del Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zona Horaria
                </label>
                <select
                  value={settings.system.timezone}
                  onChange={(e) => handleInputChange('system', 'timezone', e.target.value)}
                  className="input-field"
                >
                  <option value="America/Mexico_City">Ciudad de México</option>
                  <option value="America/New_York">Nueva York</option>
                  <option value="Europe/Madrid">Madrid</option>
                  <option value="Asia/Tokyo">Tokio</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idioma
                </label>
                <select
                  value={settings.system.language}
                  onChange={(e) => handleInputChange('system', 'language', e.target.value)}
                  className="input-field"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formato de Fecha
                </label>
                <select
                  value={settings.system.dateFormat}
                  onChange={(e) => handleInputChange('system', 'dateFormat', e.target.value)}
                  className="input-field"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formato de Hora
                </label>
                <select
                  value={settings.system.timeFormat}
                  onChange={(e) => handleInputChange('system', 'timeFormat', e.target.value)}
                  className="input-field"
                >
                  <option value="24h">24 horas</option>
                  <option value="12h">12 horas</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración de Notificaciones</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Alertas por Email</p>
                  <p className="text-sm text-gray-600">Recibir notificaciones importantes por correo electrónico</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications.emailAlerts}
                  onChange={(e) => handleInputChange('notifications', 'emailAlerts', e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Alertas por SMS</p>
                  <p className="text-sm text-gray-600">Recibir alertas críticas por mensaje de texto</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications.smsAlerts}
                  onChange={(e) => handleInputChange('notifications', 'smsAlerts', e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Notificaciones Push</p>
                  <p className="text-sm text-gray-600">Notificaciones en tiempo real en el navegador</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications.pushNotifications}
                  onChange={(e) => handleInputChange('notifications', 'pushNotifications', e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Solo Alertas Críticas</p>
                  <p className="text-sm text-gray-600">Recibir únicamente notificaciones de casos críticos</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications.criticalAlertsOnly}
                  onChange={(e) => handleInputChange('notifications', 'criticalAlertsOnly', e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración de Seguridad</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tiempo de Sesión (minutos)
                </label>
                <input
                  type="number"
                  value={settings.security.sessionTimeout}
                  onChange={(e) => handleInputChange('security', 'sessionTimeout', parseInt(e.target.value))}
                  className="input-field"
                  min="5"
                  max="120"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitud Mínima de Contraseña
                </label>
                <input
                  type="number"
                  value={settings.security.passwordMinLength}
                  onChange={(e) => handleInputChange('security', 'passwordMinLength', parseInt(e.target.value))}
                  className="input-field"
                  min="6"
                  max="20"
                />
              </div>
              <div className="md:col-span-2">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Autenticación de Dos Factores</p>
                    <p className="text-sm text-gray-600">Requerir verificación adicional para acceso</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.security.requireTwoFactor}
                    onChange={(e) => handleInputChange('security', 'requireTwoFactor', e.target.checked)}
                    className="w-5 h-5 text-purple-600 rounded"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Máximo Intentos de Login
                </label>
                <input
                  type="number"
                  value={settings.security.maxLoginAttempts}
                  onChange={(e) => handleInputChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                  className="input-field"
                  min="3"
                  max="10"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración de Respaldo</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Respaldo Automático</p>
                  <p className="text-sm text-gray-600">Realizar copias de seguridad automáticamente</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.backup.autoBackup}
                  onChange={(e) => handleInputChange('backup', 'autoBackup', e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frecuencia de Respaldo
                  </label>
                  <select
                    value={settings.backup.backupFrequency}
                    onChange={(e) => handleInputChange('backup', 'backupFrequency', e.target.value)}
                    className="input-field"
                  >
                    <option value="daily">Diario</option>
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Días de Retención
                  </label>
                  <input
                    type="number"
                    value={settings.backup.retentionDays}
                    onChange={(e) => handleInputChange('backup', 'retentionDays', parseInt(e.target.value))}
                    className="input-field"
                    min="7"
                    max="365"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ubicación de Respaldo
                </label>
                <select
                  value={settings.backup.backupLocation}
                  onChange={(e) => handleInputChange('backup', 'backupLocation', e.target.value)}
                  className="input-field"
                >
                  <option value="local">Local</option>
                  <option value="cloud">Nube</option>
                  <option value="both">Ambos</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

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

export default SystemSettings;
