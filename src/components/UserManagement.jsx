import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Search,
  Shield,
  Stethoscope,
  Heart,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: 'nurse'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Simular usuarios del sistema
      const simulatedUsers = [
        { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador Principal' },
        { username: 'doctor', password: 'doctor123', role: 'doctor', name: 'Dr. Juan Pérez' },
        { username: 'nurse', password: 'nurse123', role: 'nurse', name: 'Enf. María González' },
        { username: 'doctor2', password: 'doctor123', role: 'doctor', name: 'Dra. Ana Martínez' },
        { username: 'nurse2', password: 'nurse123', role: 'nurse', name: 'Enf. Carlos Rodríguez' }
      ];
      setUsers(simulatedUsers);
    } catch (error) {
      setError('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingUser) {
        // Update user in local state
        setUsers(prev => prev.map(u => 
          u.id === editingUser.id 
            ? { ...u, name: formData.name, email: formData.email, role: formData.role }
            : u
        ));
        setSuccess('Usuario actualizado exitosamente');
      } else {
        // Create new user in local state
        const newUser = {
          id: users.length + 1,
          ...formData,
          created_at: new Date().toISOString()
        };
        setUsers(prev => [...prev, newUser]);
        setSuccess('Usuario creado exitosamente');
      }
      
      setFormData({
        username: '',
        password: '',
        name: '',
        email: '',
        role: 'nurse'
      });
      setShowForm(false);
      setEditingUser(null);
    } catch (error) {
      setError('Error al guardar usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      name: user.name,
      email: user.email,
      role: user.role
    });
    setShowForm(true);
  };

  const handleDelete = async (userId) => {
    if (!confirm('¿Está seguro de eliminar este usuario?')) return;
    
    try {
      // In real app would have delete endpoint
      setUsers(users.filter(u => u.id !== userId));
      setSuccess('Usuario eliminado exitosamente');
    } catch (error) {
      setError('Error al eliminar usuario');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return Shield;
      case 'doctor': return Stethoscope;
      case 'nurse': return Heart;
      default: return Users;
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'doctor': return 'Médico';
      case 'nurse': return 'Enfermero';
      default: return role;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'doctor': return 'bg-blue-100 text-blue-800';
      case 'nurse': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">Solo los administradores pueden gestionar usuarios</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600">Administración de usuarios del sistema</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Nuevo Usuario
        </button>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="text-sm text-gray-600">
            {filteredUsers.length} usuarios encontrados
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Lista de Usuarios</h2>
        
        {filteredUsers.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No se encontraron usuarios</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Usuario</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Nombre</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Rol</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Fecha Creación</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((userItem) => {
                  const Icon = getRoleIcon(userItem.role);
                  return (
                    <tr key={userItem.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <Icon className="w-4 h-4 text-gray-600" />
                          </div>
                          <span className="font-medium text-gray-900">{userItem.username}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{userItem.name}</td>
                      <td className="py-3 px-4 text-gray-600">{userItem.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleColor(userItem.role)}`}>
                          {getRoleLabel(userItem.role)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(userItem.created_at).toLocaleDateString('es-ES')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(userItem)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(userItem.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingUser(null);
                    setError('');
                    setSuccess('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de Usuario *
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ingrese nombre de usuario"
                    required
                    disabled={!!editingUser}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ingrese nombre completo"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ingrese email"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rol *
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="input-field"
                    required
                  >
                    <option value="nurse">Enfermero</option>
                    <option value="doctor">Médico</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contraseña *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Ingrese contraseña"
                      required
                    />
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex-1"
                  >
                    {loading ? 'Guardando...' : editingUser ? 'Actualizar' : 'Crear Usuario'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingUser(null);
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Role Permissions Info */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Permisos por Rol</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Administrador
            </h4>
            <ul className="text-sm text-blue-800 space-y-1 ml-6">
              <li>• Crear, editar y eliminar usuarios</li>
              <li>• Gestionar permisos del sistema</li>
              <li>• Acceso completo a todos los módulos</li>
              <li>• Aceptar y gestionar registros</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <Stethoscope className="w-4 h-4" />
              Médico
            </h4>
            <ul className="text-sm text-blue-800 space-y-1 ml-6">
              <li>• Crear y editar registros médicos</li>
              <li>• Ver historiales de pacientes</li>
              <li>• Aceptar recomendaciones de IA</li>
              <li>• Actualizar evaluaciones de triage</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Enfermero
            </h4>
            <ul className="text-sm text-blue-800 space-y-1 ml-6">
              <li>• Registrar nuevos pacientes</li>
              <li>• Ingresar signos vitales</li>
              <li>• Realizar evaluaciones de triage</li>
              <li>• Ver estado de pacientes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
