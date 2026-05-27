import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from './Dashboard/AdminDashboard';
import DoctorDashboard from './Dashboard/DoctorDashboard';
import NurseDashboard from './Dashboard/NurseDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  // Render dashboard específico según el rol
  switch (user?.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'doctor':
      return <DoctorDashboard />;
    case 'nurse':
      return <NurseDashboard />;
    default:
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-600">Rol no reconocido</p>
          </div>
        </div>
      );
  }
};

export default Dashboard;
