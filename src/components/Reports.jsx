import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  BarChart3,
  TrendingUp,
  Users,
  Activity,
  Calendar,
  Download,
  Filter,
  FileText,
  Clock,
  Heart,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const { user, hasPermission } = useAuth();
  const [reportData, setReportData] = useState({
    patientStats: [],
    triageStats: [],
    monthlyStats: [],
    departmentStats: []
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [selectedReport, setSelectedReport] = useState('overview');

  // Verificar permisos para acceder a reportes
  if (!hasPermission('full_system_access')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acceso Restringido</h3>
          <p className="text-gray-600">No tienes permisos para ver reportes</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchReportData();
  }, [dateRange, selectedReport]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      // Simulate API calls - in real app would fetch from backend
      const mockData = {
        patientStats: [
          { name: 'Ene', pacientes: 145, nuevos: 45, recurrentes: 100 },
          { name: 'Feb', pacientes: 162, nuevos: 52, recurrentes: 110 },
          { name: 'Mar', pacientes: 178, nuevos: 58, recurrentes: 120 },
          { name: 'Abr', pacientes: 195, nuevos: 65, recurrentes: 130 },
          { name: 'May', pacientes: 210, nuevos: 70, recurrentes: 140 },
          { name: 'Jun', pacientes: 225, nuevos: 75, recurrentes: 150 }
        ],
        triageStats: [
          { name: 'Baja Urgencia', value: 45, color: '#10b981' },
          { name: 'Urgencia Media', value: 35, color: '#f59e0b' },
          { name: 'Alta Urgencia', value: 15, color: '#ef4444' },
          { name: 'Urgencia Crítica', value: 5, color: '#dc2626' }
        ],
        monthlyStats: [
          { month: 'Enero', atenciones: 1250, urgencias: 180, triage_avg: 2.3 },
          { month: 'Febrero', atenciones: 1380, urgencias: 195, triage_avg: 2.4 },
          { month: 'Marzo', atenciones: 1420, urgencias: 210, triage_avg: 2.5 },
          { month: 'Abril', atenciones: 1560, urgencias: 225, triage_avg: 2.6 },
          { month: 'Mayo', atenciones: 1680, urgencias: 240, triage_avg: 2.7 },
          { month: 'Junio', atenciones: 1820, urgencias: 265, triage_avg: 2.8 }
        ],
        departmentStats: [
          { department: 'Emergencia', pacientes: 450, tiempo_espera: 15, ocupacion: 85 },
          { department: 'Consulta Externa', pacientes: 680, tiempo_espera: 25, ocupacion: 72 },
          { department: 'Laboratorio', pacientes: 320, tiempo_espera: 30, ocupacion: 68 },
          { department: 'Radiología', pacientes: 280, tiempo_espera: 45, ocupacion: 78 },
          { department: 'Hospitalización', pacientes: 180, tiempo_espera: 0, ocupacion: 92 }
        ]
      };
      
      setTimeout(() => {
        setReportData(mockData);
        setLoading(false);
      }, 1000);
    } catch (error) {
      setLoading(false);
    }
  };

  const exportReport = (format) => {
    let dataStr, mimeType, fileName;
    
    const reportContent = {
      title: 'Reporte Hospitalario',
      dateRange,
      generatedBy: user?.name || 'Usuario',
      generatedAt: new Date().toLocaleString('es-ES'),
      selectedReport,
      data: reportData
    };

    switch (format) {
      case 'json':
        dataStr = JSON.stringify(reportContent, null, 2);
        mimeType = 'application/json;charset=utf-8';
        fileName = `reporte-hospitalario-${new Date().toISOString().split('T')[0]}.json`;
        break;
      
      case 'csv':
        // Convert to CSV format
        let csv = 'Reporte Hospitalario\n';
        csv += `Fecha,${reportContent.generatedAt}\n`;
        csv += `Generado por,${reportContent.generatedBy}\n`;
        csv += `Rango,${dateRange.start} a ${dateRange.end}\n\n`;
        
        if (selectedReport === 'departments') {
          csv += 'Departamento,Pacientes,Tiempo Espera,Ocupación\n';
          reportData.departmentStats.forEach(dept => {
            csv += `"${dept.department}",${dept.pacientes},${dept.tiempo_espera},${dept.ocupacion}%\n`;
          });
        } else if (selectedReport === 'triage') {
          csv += 'Nivel de Triage,Porcentaje\n';
          reportData.triageStats.forEach(stat => {
            csv += `"${stat.name}",${stat.value}%\n`;
          });
        }
        
        dataStr = csv;
        mimeType = 'text/csv;charset=utf-8';
        fileName = `reporte-hospitalario-${new Date().toISOString().split('T')[0]}.csv`;
        break;
      
      case 'pdf':
        // Create HTML content for PDF conversion
        const htmlContent = `
          <html>
            <head>
              <title>Reporte Hospitalario</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { color: #333; border-bottom: 2px solid #3b82f6; }
                h2 { color: #666; }
                table { border-collapse: collapse; width: 100%; margin: 20px 0; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f5f5f5; }
                .header { text-align: center; margin-bottom: 30px; }
                .footer { margin-top: 30px; font-size: 12px; color: #666; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Reporte Hospitalario</h1>
                <p>Fecha: ${reportContent.generatedAt}</p>
                <p>Generado por: ${reportContent.generatedBy}</p>
                <p>Rango: ${dateRange.start} a ${dateRange.end}</p>
              </div>
              <h2>Reporte: ${selectedReport}</h2>
              <div class="content">
                ${generateReportHTML()}
              </div>
              <div class="footer">
                <p>Generado por Sistema Inteligente de Triage Hospitalario</p>
              </div>
            </body>
          </html>
        `;
        
        dataStr = htmlContent;
        mimeType = 'text/html;charset=utf-8';
        fileName = `reporte-hospitalario-${new Date().toISOString().split('T')[0]}.html`;
        break;
      
      default:
        return;
    }
    
    const dataUri = `data:${mimeType},${encodeURIComponent(dataStr)}`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', fileName);
    linkElement.click();
  };

  const generateReportHTML = () => {
    switch (selectedReport) {
      case 'departments':
        let html = '<table><thead><tr><th>Departamento</th><th>Pacientes</th><th>Tiempo Espera</th><th>Ocupación</th></tr></thead><tbody>';
        reportData.departmentStats.forEach(dept => {
          html += `<tr><td>${dept.department}</td><td>${dept.pacientes}</td><td>${dept.tiempo_espera} min</td><td>${dept.ocupacion}%</td></tr>`;
        });
        html += '</tbody></table>';
        return html;
      
      case 'triage':
        html = '<table><thead><tr><th>Nivel de Triage</th><th>Porcentaje</th></tr></thead><tbody>';
        reportData.triageStats.forEach(stat => {
          html += `<tr><td>${stat.name}</td><td>${stat.value}%</td></tr>`;
        });
        html += '</tbody></table>';
        return html;
      
      default:
        return '<p>Contenido del reporte no disponible para exportación</p>';
    }
  };

  const kpiCards = [
    {
      title: 'Total Pacientes',
      value: '2,247',
      change: '+12%',
      icon: Users,
      color: 'bg-blue-500',
      positive: true
    },
    {
      title: 'Tiempo Espera Promedio',
      value: '18 min',
      change: '-15%',
      icon: Clock,
      color: 'bg-green-500',
      positive: true
    },
    {
      title: 'Tasa Ocupación',
      value: '78%',
      change: '+5%',
      icon: Activity,
      color: 'bg-yellow-500',
      positive: false
    },
    {
      title: 'Satisfacción Paciente',
      value: '4.6/5',
      change: '+8%',
      icon: Heart,
      color: 'bg-purple-500',
      positive: true
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Generando reportes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes y Estadísticas</h1>
          <p className="text-gray-600">Análisis de datos hospitalarios</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10 hidden hover:block">
              <button
                onClick={() => exportReport('json')}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                📄 Exportar como JSON
              </button>
              <button
                onClick={() => exportReport('csv')}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                📊 Exportar como CSV
              </button>
              <button
                onClick={() => exportReport('pdf')}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                📋 Exportar como PDF/HTML
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Rango de fechas:</span>
          </div>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="input-field"
          />
          <span className="text-gray-500">a</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${kpi.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  kpi.positive ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className="w-3 h-3" />
                  <span>{kpi.change}</span>
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                <p className="text-sm text-gray-600">{kpi.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Report Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Vista General', icon: BarChart3 },
            { id: 'patients', label: 'Pacientes', icon: Users },
            { id: 'triage', label: 'Triage', icon: Activity },
            { id: 'departments', label: 'Departamentos', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedReport(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedReport === tab.id
                    ? 'border-primary-500 text-primary-600'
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

      {/* Report Content */}
      <div className="space-y-6">
        {selectedReport === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Tendencia de Pacientes
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportData.patientStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="pacientes" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="nuevos" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="recurrentes" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Distribución de Triage
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.triageStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {reportData.triageStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {selectedReport === 'patients' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Estadísticas Mensuales de Pacientes
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={reportData.monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="atenciones" fill="#3b82f6" />
                <Bar dataKey="urgencias" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {selectedReport === 'triage' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Niveles de Triage
              </h3>
              <div className="space-y-4">
                {reportData.triageStats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: stat.color }}
                      ></div>
                      <span className="font-medium text-gray-900">{stat.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{ width: `${stat.value * 2}%`, backgroundColor: stat.color }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12">
                        {stat.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Métricas de Triage
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Tiempo promedio de evaluación</span>
                  <span className="font-semibold text-gray-900">8.5 minutos</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Precisión del sistema IA</span>
                  <span className="font-semibold text-gray-900">94%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Triage promedio mensual</span>
                  <span className="font-semibold text-gray-900">2.6</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Casos críticos atendidos</span>
                  <span className="font-semibold text-gray-900">47</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedReport === 'departments' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Estadísticas por Departamento
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Departamento</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Pacientes</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Tiempo Espera</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Ocupación</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.departmentStats.map((dept, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3 px-4 font-medium text-gray-900">{dept.department}</td>
                      <td className="py-3 px-4 text-gray-600">{dept.pacientes}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {dept.tiempo_espera > 0 ? `${dept.tiempo_espera} min` : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                dept.ocupacion > 80 ? 'bg-red-500' :
                                dept.ocupacion > 60 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${dept.ocupacion}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {dept.ocupacion}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          dept.ocupacion > 80 ? 'bg-red-100 text-red-800' :
                          dept.ocupacion > 60 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {dept.ocupacion > 80 ? 'Alto' : dept.ocupacion > 60 ? 'Medio' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
