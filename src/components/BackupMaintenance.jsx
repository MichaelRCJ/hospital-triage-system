import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  Shield,
  Database,
  Download,
  Upload,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  HardDrive,
  Cloud,
  Calendar,
  FileText,
  Trash2
} from 'lucide-react';
import Notification from './Notification';

const BackupMaintenance = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, showInfo, notifications, removeNotification } = useNotification();
  
  const [backups, setBackups] = useState([]);
  const [systemStatus, setSystemStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [isBackupRunning, setIsBackupRunning] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState(null);

  useEffect(() => {
    if (!hasPermission('backup_data')) {
      return;
    }
    fetchBackupData();
    fetchSystemStatus();
  }, []);

  const fetchBackupData = async () => {
    try {
      // Simulated backup data
      const simulatedBackups = [
        {
          id: 1,
          filename: 'backup_2024_01_15_14_30.zip',
          date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          size: '245.7 MB',
          type: 'automatic',
          status: 'completed',
          location: 'local'
        },
        {
          id: 2,
          filename: 'backup_2024_01_15_08_30.zip',
          date: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
          size: '244.2 MB',
          type: 'automatic',
          status: 'completed',
          location: 'cloud'
        },
        {
          id: 3,
          filename: 'backup_2024_01_14_20_30.zip',
          date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
          size: '243.8 MB',
          type: 'manual',
          status: 'completed',
          location: 'local'
        },
        {
          id: 4,
          filename: 'backup_2024_01_14_14_30.zip',
          date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          size: '242.1 MB',
          type: 'automatic',
          status: 'completed',
          location: 'cloud'
        },
        {
          id: 5,
          filename: 'backup_2024_01_14_08_30.zip',
          date: new Date(Date.now() - 1000 * 60 * 60 * 32).toISOString(),
          size: '241.5 MB',
          type: 'automatic',
          status: 'completed',
          location: 'local'
        }
      ];

      setBackups(simulatedBackups);
    } catch (error) {
      showError('Error al cargar información de respaldos');
    }
  };

  const fetchSystemStatus = async () => {
    try {
      // Simulated system status
      setSystemStatus({
        database: {
          status: 'healthy',
          size: '245.8 MB',
          lastOptimized: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
          tables: 8,
          records: 1547
        },
        storage: {
          total: '10 GB',
          used: '3.2 GB',
          available: '6.8 GB',
          percentage: 32
        },
        performance: {
          cpuUsage: 15,
          memoryUsage: 45,
          diskIO: 8,
          networkIO: 12
        },
        lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        nextScheduledBackup: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString()
      });
    } catch (error) {
      showError('Error al cargar estado del sistema');
    }
  };

  const performBackup = async (type = 'manual') => {
    if (isBackupRunning) return;

    setIsBackupRunning(true);
    setBackupProgress(0);
    setLoading(true);

    try {
      // Simulate backup progress
      for (let i = 0; i <= 100; i += 10) {
        setBackupProgress(i);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      const newBackup = {
        id: backups.length + 1,
        filename: `backup_${new Date().toISOString().replace(/[:.]/g, '_').slice(0, -5)}.zip`,
        date: new Date().toISOString(),
        size: '246.3 MB',
        type: type,
        status: 'completed',
        location: 'local'
      };

      setBackups(prev => [newBackup, ...prev]);
      showSuccess('Respaldo completado exitosamente');
    } catch (error) {
      showError('Error al realizar respaldo');
    } finally {
      setIsBackupRunning(false);
      setBackupProgress(0);
      setLoading(false);
      fetchSystemStatus();
    }
  };

  const restoreBackup = async (backupId) => {
    try {
      setLoading(true);
      // Simulate restore process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      showSuccess('Restauración completada exitosamente');
      showInfo('El sistema se reiniciará para aplicar los cambios');
    } catch (error) {
      showError('Error al restaurar respaldo');
    } finally {
      setLoading(false);
    }
  };

  const deleteBackup = async (backupId) => {
    try {
      setBackups(prev => prev.filter(b => b.id !== backupId));
      showSuccess('Respaldo eliminado exitosamente');
    } catch (error) {
      showError('Error al eliminar respaldo');
    }
  };

  const optimizeDatabase = async () => {
    try {
      setLoading(true);
      // Simulate optimization
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      showSuccess('Base de datos optimizada exitosamente');
      fetchSystemStatus();
    } catch (error) {
      showError('Error al optimizar base de datos');
    } finally {
      setLoading(false);
    }
  };

  const cleanupLogs = async () => {
    try {
      setLoading(true);
      // Simulate cleanup
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      showSuccess('Logs del sistema limpiados exitosamente');
    } catch (error) {
      showError('Error al limpiar logs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getBackupTypeColor = (type) => {
    switch (type) {
      case 'automatic': return 'bg-blue-100 text-blue-800';
      case 'manual': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!hasPermission('backup_data')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para realizar respaldos y mantenimiento</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Respaldo y Mantenimiento</h1>
          <p className="text-gray-600">Gestión de respaldos y mantenimiento del sistema</p>
        </div>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <Database className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Base de Datos</p>
              <p className={`font-semibold ${getStatusColor(systemStatus.database?.status)}`}>
                {systemStatus.database?.status === 'healthy' ? 'Saludable' : 'Error'}
              </p>
              <p className="text-xs text-gray-500">{systemStatus.database?.size}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <HardDrive className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Almacenamiento</p>
              <p className="font-semibold">{systemStatus.storage?.percentage}%</p>
              <p className="text-xs text-gray-500">{systemStatus.storage?.used} de {systemStatus.storage?.total}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Último Respaldo</p>
              <p className="font-semibold text-sm">
                {systemStatus.lastBackup ? new Date(systemStatus.lastBackup).toLocaleString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'N/A'}
              </p>
              <p className="text-xs text-gray-500">Hoy</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-orange-600" />
            <div>
              <p className="text-sm text-gray-600">Próximo Respaldo</p>
              <p className="font-semibold text-sm">
                {systemStatus.nextScheduledBackup ? new Date(systemStatus.nextScheduledBackup).toLocaleString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'N/A'}
              </p>
              <p className="text-xs text-gray-500">Programado</p>
            </div>
          </div>
        </div>
      </div>

      {/* Backup Progress */}
      {isBackupRunning && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
            <h3 className="text-lg font-semibold text-gray-900">Realizando Respaldo...</h3>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${backupProgress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">{backupProgress}% completado</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-blue-500">
          <div className="flex items-center gap-3 mb-3">
            <Database className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Respaldo Manual</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Crear un respaldo inmediato del sistema
          </p>
          <button
            onClick={() => performBackup('manual')}
            disabled={isBackupRunning}
            className="btn-primary w-full text-sm disabled:opacity-50"
          >
            {isBackupRunning ? 'En Progreso...' : 'Crear Respaldo'}
          </button>
        </div>

        <div className="card p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-3 mb-3">
            <Settings className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Optimizar Base de Datos</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Optimizar rendimiento de la base de datos
          </p>
          <button
            onClick={optimizeDatabase}
            disabled={loading}
            className="btn-secondary w-full text-sm disabled:opacity-50"
          >
            {loading ? 'Optimizando...' : 'Optimizar'}
          </button>
        </div>

        <div className="card p-6 border-l-4 border-purple-500">
          <div className="flex items-center gap-3 mb-3">
            <Trash2 className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Limpiar Logs</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Eliminar logs antiguos del sistema
          </p>
          <button
            onClick={cleanupLogs}
            disabled={loading}
            className="btn-secondary w-full text-sm disabled:opacity-50"
          >
            {loading ? 'Limpiando...' : 'Limpiar'}
          </button>
        </div>
      </div>

      {/* Backup History */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Historial de Respaldos</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Database className="w-4 h-4" />
            {backups.length} respaldos
          </div>
        </div>

        <div className="space-y-3">
          {backups.map((backup) => (
            <div key={backup.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Database className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{backup.filename}</p>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getBackupTypeColor(backup.type)}`}>
                      {backup.type === 'automatic' ? 'Automático' : 'Manual'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(backup.date).toLocaleString('es-ES')}
                    </span>
                    <span className="flex items-center gap-1">
                      <HardDrive className="w-3 h-3" />
                      {backup.size}
                    </span>
                    <span className="flex items-center gap-1">
                      {backup.location === 'cloud' ? <Cloud className="w-3 h-3" /> : <Database className="w-3 h-3" />}
                      {backup.location === 'cloud' ? 'Nube' : 'Local'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedBackup(backup)}
                  className="btn-secondary text-xs px-3 py-1"
                >
                  <FileText className="w-3 h-3" />
                </button>
                <button
                  onClick={() => restoreBackup(backup.id)}
                  className="btn-secondary text-xs px-3 py-1"
                >
                  <Upload className="w-3 h-3" />
                </button>
                <button
                  onClick={() => deleteBackup(backup.id)}
                  className="btn-secondary text-xs px-3 py-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Rendimiento del Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Uso de Recursos</h4>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU</span>
                  <span>{systemStatus.performance?.cpuUsage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${systemStatus.performance?.cpuUsage}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memoria</span>
                  <span>{systemStatus.performance?.memoryUsage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-600 h-2 rounded-full"
                    style={{ width: `${systemStatus.performance?.memoryUsage}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Disco</span>
                  <span>{systemStatus.performance?.diskIO}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${systemStatus.performance?.diskIO}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-700 mb-3">Información de la Base de Datos</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tablas:</span>
                <span className="font-medium">{systemStatus.database?.tables}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Registros:</span>
                <span className="font-medium">{systemStatus.database?.records?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tamaño:</span>
                <span className="font-medium">{systemStatus.database?.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Última optimización:</span>
                <span className="font-medium">
                  {systemStatus.database?.lastOptimized ? 
                    new Date(systemStatus.database.lastOptimized).toLocaleString('es-ES') : 
                    'N/A'
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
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

export default BackupMaintenance;
