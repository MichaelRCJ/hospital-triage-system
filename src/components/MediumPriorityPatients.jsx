import React from 'react';
import { Clock, User, ChevronRight, AlertCircle } from 'lucide-react';

const MediumPriorityPatients = ({ patients }) => {
  if (!patients || patients.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-yellow-900">
                Pacientes de Prioridad Media
              </h3>
              <p className="text-yellow-700 text-sm">
                {patients.length} paciente{patients.length > 1 ? 's' : ''} requieren atención
              </p>
            </div>
          </div>
        </div>

        {/* Medium Priority Patients List */}
        <div className="space-y-3">
          {patients.map((patient, index) => (
            <div key={patient.id || index} className="bg-white rounded-lg p-3 border border-yellow-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <User className="w-5 h-5 text-yellow-600" />
                    <div>
                      <h4 className="font-bold text-gray-900">
                        {patient.patient_name || `${patient.first_name} ${patient.last_name}`}
                      </h4>
                      <p className="text-sm text-gray-600">
                        CI: {patient.ci || 'N/A'} | Habitación: {patient.room || 'Sin asignar'}
                      </p>
                    </div>
                  </div>

                  {/* Chief Complaint */}
                  {patient.chief_complaint && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded text-sm">
                      <span className="text-yellow-800 font-medium">Motivo: </span>
                      <span className="text-yellow-700">{patient.chief_complaint}</span>
                    </div>
                  )}
                </div>

                {/* Time and Actions */}
                <div className="flex flex-col items-end gap-2 ml-4">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {patient.assessment_date ? 
                      new Date(patient.assessment_date).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 
                      'Hoy'
                    }
                  </div>
                  
                  <button 
                    onClick={() => window.location.href = `/medical-history?patient=${patient.id}`}
                    className="btn-secondary text-xs px-3 py-1 flex items-center gap-1"
                  >
                    Ver Detalles
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 text-sm text-yellow-700">
          <strong>Recomendación:</strong> Atención dentro de las próximas horas
        </div>
      </div>
    </div>
  );
};

export default MediumPriorityPatients;
