import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  UserPlus,
  Settings,
  FileText,
  Activity,
  Heart,
  LogOut,
  Calendar,
  Pill,
  Microscope,
  AlertTriangle,
  Monitor,
  Shield,
  Home
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Menu items dinámicos según rol
  const getMenuItems = () => {
    const baseItems = [
      {
        path: '/dashboard',
        icon: LayoutDashboard,
        label: 'Dashboard',
        permission: true // Siempre visible
      }
    ];

    if (user?.role === 'admin') {
      return [
        ...baseItems,
        {
          path: '/users',
          icon: Users,
          label: 'Gestión de Usuarios',
          permission: hasPermission('create_user')
        },
        {
          path: '/patients',
          icon: UserPlus,
          label: 'Registro de Pacientes',
          permission: hasPermission('register_patients')
        },
        {
          path: '/reports',
          icon: BarChart3,
          label: 'Reportes',
          permission: hasPermission('view_reports')
        },
        {
          path: '/system-settings',
          icon: Settings,
          label: 'Configuración del Sistema',
          permission: hasPermission('manage_settings')
        },
        {
          path: '/audit-logs',
          icon: FileText,
          label: 'Logs del Sistema',
          permission: hasPermission('view_audit_logs')
        },
        {
          path: '/backup',
          icon: Shield,
          label: 'Respaldo y Mantenimiento',
          permission: hasPermission('backup_data')
        }
      ];
    }

    if (user?.role === 'doctor') {
      return [
        ...baseItems,
        {
          path: '/medical-history',
          icon: FileText,
          label: 'Historial Médico',
          permission: hasPermission('view_histories')
        },
        {
          path: '/appointments',
          icon: Calendar,
          label: 'Citas y Consultas',
          permission: hasPermission('manage_appointments')
        },
        {
          path: '/prescriptions',
          icon: Pill,
          label: 'Recetas Médicas',
          permission: hasPermission('prescribe_medications')
        },
        {
          path: '/lab-results',
          icon: Microscope,
          label: 'Resultados de Laboratorio',
          permission: hasPermission('view_lab_results')
        },
        {
          path: '/emergency',
          icon: AlertTriangle,
          label: 'Respuesta de Emergencia',
          permission: hasPermission('emergency_response')
        }
      ];
    }

    if (user?.role === 'nurse') {
      return [
        ...baseItems,
        {
          path: '/patients',
          icon: UserPlus,
          label: 'Registro de Pacientes',
          permission: hasPermission('register_patients')
        },
        {
          path: '/triage',
          icon: Activity,
          label: 'Sistema de Triage',
          permission: hasPermission('perform_triage')
        },
        {
          path: '/vital-signs',
          icon: Heart,
          label: 'Signos Vitales',
          permission: hasPermission('input_vital_signs')
        },
        {
          path: '/patient-monitoring',
          icon: Monitor,
          label: 'Monitoreo de Pacientes',
          permission: hasPermission('monitor_patients')
        },
        {
          path: '/medication-admin',
          icon: Pill,
          label: 'Administración de Medicamentos',
          permission: hasPermission('administer_medications')
        },
        {
          path: '/wound-care',
          icon: Heart,
          label: 'Cuidado de Heridas',
          permission: hasPermission('wound_care')
        },
        {
          path: '/infection-control',
          icon: Shield,
          label: 'Control de Infecciones',
          permission: hasPermission('infection_control')
        },
        {
          path: '/discharge-planning',
          icon: Home,
          label: 'Planificación de Alta',
          permission: hasPermission('discharge_planning')
        }
      ];
    }

    return baseItems;
  };

  const menuItems = getMenuItems();

  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: 'Administrador',
      doctor: 'Médico',
      nurse: 'Enfermero'
    };
    return roles[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-800',
      doctor: 'bg-blue-100 text-blue-800',
      nurse: 'bg-green-100 text-green-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="w-64 bg-white shadow-lg h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Triage System
            </h1>
            <p className="text-xs text-gray-500">Hospital Inteligente</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          if (item.permission === false) return null;
          
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`sidebar-item w-full ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || user?.username}
              </p>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getRoleColor(user?.role)}`}>
                {getRoleLabel(user?.role)}
              </span>
            </div>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="sidebar-item w-full text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
