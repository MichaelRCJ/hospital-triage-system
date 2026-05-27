import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            // Decodificar token simulado
            const decoded = JSON.parse(atob(token));
            
            // Verificar si el token no está expirado (24 horas)
            const isExpired = Date.now() - decoded.timestamp > 24 * 60 * 60 * 1000;
            
            if (isExpired) {
              localStorage.removeItem('token');
              setUser(null);
            } else {
              // Buscar usuario en la base de datos local
              const users = [
                { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador Principal' },
                { username: 'doctor', password: 'doctor123', role: 'doctor', name: 'Dr. Juan Pérez' },
                { username: 'nurse', password: 'nurse123', role: 'nurse', name: 'Enf. María González' },
                { username: 'doctor2', password: 'doctor123', role: 'doctor', name: 'Dra. Ana Martínez' },
                { username: 'nurse2', password: 'nurse123', role: 'nurse', name: 'Enf. Carlos Rodríguez' }
              ];
              
              const user = users.find(u => u.username === decoded.user);
              if (user) {
                const { password, ...userWithoutPassword } = user;
                setUser(userWithoutPassword);
              } else {
                localStorage.removeItem('token');
                setUser(null);
              }
            }
          } catch (decodeError) {
            localStorage.removeItem('token');
            setUser(null);
          }
        }
      } catch (error) {
        // Silently handle auth errors during initialization
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      // Simulación de autenticación local
      const users = [
        { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador Principal' },
        { username: 'doctor', password: 'doctor123', role: 'doctor', name: 'Dr. Juan Pérez' },
        { username: 'nurse', password: 'nurse123', role: 'nurse', name: 'Enf. María González' },
        { username: 'doctor2', password: 'doctor123', role: 'doctor', name: 'Dra. Ana Martínez' },
        { username: 'nurse2', password: 'nurse123', role: 'nurse', name: 'Enf. Carlos Rodríguez' }
      ];

      const user = users.find(u => 
        u.username === credentials.username && u.password === credentials.password
      );

      if (!user) {
        return { 
          success: false, 
          error: 'Usuario o contraseña incorrectos' 
        };
      }

      // Generar token simulado
      const token = btoa(JSON.stringify({ user: user.username, role: user.role, timestamp: Date.now() }));
      localStorage.setItem('token', token);
      
      // Guardar usuario sin contraseña
      const { password, ...userWithoutPassword } = user;
      setUser(userWithoutPassword);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: 'Error de autenticación' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    
    const permissions = {
      admin: [
        'create_user', 'edit_user', 'delete_user', 'accept_records', 'manage_permissions', 'full_system_access',
        'view_reports', 'manage_system', 'view_audit_logs', 'manage_settings', 'backup_data', 'system_maintenance'
      ],
      doctor: [
        'create_medical_records', 'edit_diagnoses', 'view_histories', 'accept_recommendations',
        'view_critical_alerts', 'prescribe_medications', 'order_tests', 'view_lab_results', 'manage_appointments',
        'discharge_patients', 'medical_consultation', 'emergency_response'
      ],
      nurse: [
        'register_patients', 'input_vital_signs', 'edit_basic_info', 'view_patient_status', 'perform_triage',
        'administer_medications', 'monitor_patients', 'update_patient_records', 'manage_patient_care',
        'emergency_triage', 'patient_admission', 'discharge_planning', 'wound_care', 'infection_control'
      ]
    };
    
    return permissions[user.role]?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      hasPermission,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
