import React, { useState, useEffect } from 'react';
import { AlertTriangle, Heart, Clock, User, Phone, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import CriticalAlertSound from './CriticalAlertSound';

const CriticalPatientsAlert = ({ criticalPatients }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [playSound, setPlaySound] = useState(false);

  // Play sound when critical patients are detected
  useEffect(() => {
    if (criticalPatients && criticalPatients.length > 0 && soundEnabled) {
      setPlaySound(true);
      const timer = setTimeout(() => setPlaySound(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [criticalPatients, soundEnabled]);

  if (!criticalPatients || criticalPatients.length === 0 || !isVisible) {
    return null;
  }

  return (
    <div className="mb-6 animate-pulse">
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-900">
                ¡ALERTA CRÍTICA!
              </h3>
              <p className="text-red-700 text-sm">
                {criticalPatients.length} paciente{criticalPatients.length > 1 ? 's' : ''} en estado crítico
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-100"
              title={soundEnabled ? 'Silenciar alertas' : 'Activar alertas sonoras'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="text-red-500 hover:text-red-700 p-1"
            >
              ×
            </button>
          </div>
        </div>

        {/* Critical Patients List */}
        <div className="space-y-3">
          {criticalPatients.map((patient, index) => (
            <div key={patient.id || index} className="bg-white rounded-lg p-4 border border-red-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <User className="w-5 h-5 text-red-600" />
                    <div>
                      <h4 className="font-bold text-gray-900">
                        {patient.patient_name || `${patient.first_name} ${patient.last_name}`}
                      </h4>
                      <p className="text-sm text-gray-600">
                        CI: {patient.ci || 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    {/* Vital Signs */}
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-500" />
                      <span className="text-gray-700">
                        FC: <span className="font-medium">{patient.heart_rate || '--'} lpm</span>
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">T</span>
                      </div>
                      <span className="text-gray-700">
                        Temp: <span className="font-medium">{patient.temperature || '--'}°C</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">O₂</span>
                      </div>
                      <span className="text-gray-700">
                        Sat: <span className="font-medium">{patient.oxygen_saturation || '--'}%</span>
                      </span>
                    </div>
                  </div>

                  {/* Chief Complaint */}
                  {patient.chief_complaint && (
                    <div className="mt-3 p-2 bg-red-50 rounded text-sm">
                      <span className="text-red-800 font-medium">Motivo: </span>
                      <span className="text-red-700">{patient.chief_complaint}</span>
                    </div>
                  )}

                  {/* AI Recommendation */}
                  {patient.ai_recommendation && (
                    <div className="mt-2 p-2 bg-orange-50 rounded text-sm">
                      <span className="text-orange-800 font-medium">IA: </span>
                      <span className="text-orange-700">{patient.ai_recommendation}</span>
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
                      'Ahora'
                    }
                  </div>
                  
                  <button 
                    onClick={() => window.location.href = `/medical-history?patient=${patient.id}`}
                    className="btn-primary text-xs px-3 py-1 flex items-center gap-1"
                  >
                    Ver Detalles
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-red-700">
            <strong>Acción recomendada:</strong> Atención médica inmediata
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary text-sm px-4 py-2">
              <Phone className="w-4 h-4 inline mr-1" />
              Contactar Médico
            </button>
            <button className="btn-primary text-sm px-4 py-2">
              Ver Todos
            </button>
          </div>
        </div>
      </div>

      {/* Alert Sound Component */}
      <CriticalAlertSound shouldPlay={playSound} />
    </div>
  );
};

export default CriticalPatientsAlert;
