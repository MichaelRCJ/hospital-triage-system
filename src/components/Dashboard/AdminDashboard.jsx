import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import usePatients from '../../hooks/usePatients';
import axios from 'axios';
import {
  Users,
  UserPlus,
  Settings,
  BarChart3,
  Activity,
  TrendingUp,
  Clock,
  AlertTriangle,
  FileText,
  Shield
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { patients } = usePatients();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    todayRegistrations: 0,
    systemHealth: 0
  });
  const [userStats, setUserStats] = useState([]);
  const [systemActivity, setSystemActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, [patients]);

  const fetchAdminData = async () => {
    try {
      // Simular datos de estadísticas administrativas
      const data = {
        totalUsers: 5,
        totalPatients: patients.length,
        todayRegistrations: patients.filter(p => {
          const today = new Date().toDateString();
          const patientDate = new Date(p.created_at || Date.now()).toDateString();
          return today === patientDate;
        }).length,
        systemHealth: 98
      };
      
      setStats({
        totalUsers: 5,
        totalPatients: data.totalPatients,
        todayRegistrations: data.todayRegistrations,
        systemHealth: data.systemHealth
      });

      // Transform user stats for pie chart
      const roleColors = {
        'admin': '#8b5cf6',
        'doctor': '#3b82f6', 
        'nurse': '#10b981'
      };
      
      const roleNames = {
        'admin': 'Administradores',
        'doctor': 'Médicos',
        'nurse': 'Enfermeros'
      };

      setUserStats(data.usersByRole.map(role => ({
        role: roleNames[role.role] || role.role,
        count: role.count,
        color: roleColors[role.role] || '#6b7280'
      })));

      // Simulated system activity (would come from real logs)
      setSystemActivity([
        { time: '00:00', logins: 2, registrations: 1 },
        { time: '04:00', logins: 1, registrations: 0 },
        { time: '08:00', logins: 8, registrations: 5 },
        { time: '12:00', logins: 12, registrations: 8 },
        { time: '16:00', logins: 15, registrations: 12 },
        { time: '20:00', logins: 6, registrations: 3 }
      ]);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Navigation functions
  const navigateToUsers = () => {
    window.location.href = '/users';
  };

  const navigateToReports = () => {
    window.location.href = '/reports';
  };

  const adminCards = [
    {
      title: 'Total Usuarios',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-purple-500',
      description: 'Personal del sistema'
    },
    {
      title: 'Total Pacientes',
      value: stats.totalPatients,
      icon: UserPlus,
      color: 'bg-blue-500',
      description: 'Registrados en el sistema'
    },
    {
      title: 'Registros Hoy',
      value: stats.todayRegistrations,
      icon: Activity,
      color: 'bg-green-500',
      description: 'Nuevos pacientes'
    },
    {
      title: 'Salud del Sistema',
      value: `${stats.systemHealth}%`,
      icon: Shield,
      color: 'bg-emerald-500',
      description: 'Estado operativo'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando panel administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel Administrativo</h1>
          <p className="text-gray-600">
            Gestión del sistema y usuarios
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-lg text-sm">
            <Shield className="w-4 h-4" />
            Administrador
          </div>
        </div>
      </div>

      {/* Admin Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-sm font-medium text-gray-900">{card.title}</p>
                <p className="text-xs text-gray-500">{card.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Distribución de Personal
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {userStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* System Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Actividad del Sistema
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={systemActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="logins" stroke="#8b5cf6" strokeWidth={2} name="Inicios de Sesión" />
              <Line type="monotone" dataKey="registrations" stroke="#3b82f6" strokeWidth={2} name="Registros" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-purple-500">
          <div className="flex items-center gap-3 mb-3">
            <UserPlus className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Gestión de Usuarios</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Administra cuentas de personal y sus permisos
          </p>
          <button onClick={navigateToUsers} className="btn-secondary w-full text-sm">
            Ir a Usuarios
          </button>
        </div>

        <div className="card p-6 border-l-4 border-blue-500">
          <div className="flex items-center gap-3 mb-3">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Reportes del Sistema</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Estadísticas y análisis del hospital
          </p>
          <button onClick={navigateToReports} className="btn-secondary w-full text-sm">
            Ver Reportes
          </button>
        </div>

        <div className="card p-6 border-l-4 border-green-500">
          <div className="flex items-center gap-3 mb-3">
            <Settings className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Configuración</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Ajustes del sistema y preferencias
          </p>
          <button className="btn-secondary w-full text-sm">
            Configurar
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad Reciente del Sistema</h3>
        <div className="space-y-3">
          {[
            { action: 'Nuevo usuario registrado', user: 'Dr. Juan Pérez', time: 'Hace 10 min', type: 'user' },
            { action: 'Sistema actualizado', user: 'Sistema', time: 'Hace 1 hora', type: 'system' },
            { action: 'Backup completado', user: 'Sistema', time: 'Hace 2 horas', type: 'system' },
            { action: 'Usuario eliminado', user: 'Enf. María García', time: 'Hace 3 horas', type: 'user' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'user' ? 'bg-purple-500' : 'bg-blue-500'
                }`}></div>
                <div>
                  <p className="font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">Por: {activity.user}</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
