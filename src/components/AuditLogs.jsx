import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import {
  FileText,
  Search,
  Filter,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Info,
  Users,
  Settings,
  Database,
  Calendar,
  Clock
} from 'lucide-react';
import Notification from './Notification';

const AuditLogs = () => {
  const { user, hasPermission } = useAuth();
  const { showSuccess, showError, notifications, removeNotification } = useNotification();
  
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    if (!hasPermission('view_audit_logs')) {
      return;
    }
    fetchLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, searchTerm, filterType, filterDate]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      
      // Simulated audit logs
      const simulatedLogs = [
        {
          id: 1,
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
          user: 'Dr. Juan Pérez',
          action: 'login',
          description: 'Inicio de sesión exitoso',
          type: 'info',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        {
          id: 2,
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          user: 'Enf. María García',
          action: 'patient_registered',
          description: 'Registró nuevo paciente: Ana Martínez',
          type: 'success',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        {
          id: 3,
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          user: 'Admin Sistema',
          action: 'system_backup',
          description: 'Respaldo automático completado',
          type: 'success',
          ip: '192.168.1.1',
          userAgent: 'System/1.0'
        },
        {
          id: 4,
          timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
          user: 'Dr. Carlos López',
          action: 'medical_record_created',
          description: 'Creó registro médico para paciente #123',
          type: 'info',
          ip: '192.168.1.102',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        },
        {
          id: 5,
          timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
          user: 'Desconocido',
          action: 'login_failed',
          description: 'Intento de acceso fallido - credenciales incorrectas',
          type: 'error',
          ip: '192.168.1.200',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        {
          id: 6,
          timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
          user: 'Enf. Laura Sánchez',
          action: 'medication_administered',
          description: 'Administró medicamento: Paracetamol 500mg',
          type: 'success',
          ip: '192.168.1.103',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        {
          id: 7,
          timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
          user: 'Admin Sistema',
          action: 'settings_updated',
          description: 'Actualizó configuración del sistema',
          type: 'warning',
          ip: '192.168.1.1',
          userAgent: 'System/1.0'
        },
        {
          id: 8,
          timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
          user: 'Dr. Roberto Díaz',
          action: 'triage_performed',
          description: 'Realizó triage de emergencia',
          type: 'success',
          ip: '192.168.1.104',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15'
        }
      ];

      setLogs(simulatedLogs);
    } catch (error) {
      showError('Error al cargar logs del sistema');
    } finally {
      setLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = [...logs];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(log => log.type === filterType);
    }

    // Filter by date
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (filterDate) {
      case 'today':
        filtered = filtered.filter(log => new Date(log.timestamp) >= today);
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(log => new Date(log.timestamp) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(log => new Date(log.timestamp) >= monthAgo);
        break;
    }

    setFilteredLogs(filtered);
  };

  const exportLogs = () => {
    try {
      const csvContent = [
        ['Timestamp', 'Usuario', 'Acción', 'Descripción', 'Tipo', 'IP', 'User Agent'],
        ...filteredLogs.map(log => [
          new Date(log.timestamp).toLocaleString('es-ES'),
          log.user,
          log.action,
          log.description,
          log.type,
          log.ip,
          log.userAgent
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      showSuccess('Logs exportados exitosamente');
    } catch (error) {
      showError('Error al exportar logs');
    }
  };

  const getLogIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'info': return <Info className="w-4 h-4 text-blue-600" />;
      default: return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getLogTypeColor = (type) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'login': case 'login_failed': return <Users className="w-4 h-4" />;
      case 'patient_registered': return <Users className="w-4 h-4" />;
      case 'system_backup': return <Database className="w-4 h-4" />;
      case 'settings_updated': return <Settings className="w-4 h-4" />;
      case 'medical_record_created': return <FileText className="w-4 h-4" />;
      case 'medication_administered': return <FileText className="w-4 h-4" />;
      case 'triage_performed': return <AlertTriangle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  if (!hasPermission('view_audit_logs')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para ver logs del sistema</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando logs del sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Logs del Sistema</h1>
          <p className="text-gray-600">Registro de actividades y eventos del sistema</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportLogs}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar
          </button>
          <button
            onClick={fetchLogs}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input-field"
            >
              <option value="all">Todos los tipos</option>
              <option value="info">Información</option>
              <option value="success">Éxito</option>
              <option value="warning">Advertencia</option>
              <option value="error">Error</option>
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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{filteredLogs.length}</p>
              <p className="text-sm text-gray-600">Total Logs</p>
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
                {filteredLogs.filter(l => l.type === 'success').length}
              </p>
              <p className="text-sm text-gray-600">Éxitos</p>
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
                {filteredLogs.filter(l => l.type === 'warning').length}
              </p>
              <p className="text-sm text-gray-600">Advertencias</p>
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
                {filteredLogs.filter(l => l.type === 'error').length}
              </p>
              <p className="text-sm text-gray-600">Errores</p>
            </div>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Timestamp</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Usuario</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Acción</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Descripción</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Tipo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">IP</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedLog(log)}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(log.timestamp).toLocaleString('es-ES')}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-3 h-3 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">{log.user}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getActionIcon(log.action)}
                      <span className="text-sm text-gray-600">{log.action}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-900">{log.description}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getLogIcon(log.type)}
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getLogTypeColor(log.type)}`}>
                        {log.type}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-600">{log.ip}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Detalles del Log</h2>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Timestamp</p>
                    <p className="font-medium">{new Date(selectedLog.timestamp).toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Usuario</p>
                    <p className="font-medium">{selectedLog.user}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Acción</p>
                    <p className="font-medium">{selectedLog.action}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tipo</p>
                    <div className="flex items-center gap-2">
                      {getLogIcon(selectedLog.type)}
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getLogTypeColor(selectedLog.type)}`}>
                        {selectedLog.type}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Descripción</p>
                  <p className="font-medium">{selectedLog.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Dirección IP</p>
                    <p className="font-medium">{selectedLog.ip}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">User Agent</p>
                    <p className="font-medium text-sm">{selectedLog.userAgent}</p>
                  </div>
                </div>
              </div>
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

export default AuditLogs;
