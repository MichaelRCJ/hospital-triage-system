import React from 'react';

const PainScaleSelector = ({ value, onChange }) => {
  const painLevels = [
    { level: 0, emoji: '😊', color: 'bg-green-500', label: 'Sin dolor' },
    { level: 1, emoji: '🙂', color: 'bg-green-400', label: 'Muy leve' },
    { level: 2, emoji: '😐', color: 'bg-yellow-400', label: 'Leve' },
    { level: 3, emoji: '😕', color: 'bg-yellow-500', label: 'Moderado' },
    { level: 4, emoji: '😟', color: 'bg-orange-400', label: 'Moderado-severo' },
    { level: 5, emoji: '😣', color: 'bg-orange-500', label: 'Severo' },
    { level: 6, emoji: '😖', color: 'bg-red-400', label: 'Muy severo' },
    { level: 7, emoji: '😫', color: 'bg-red-500', label: 'Intenso' },
    { level: 8, emoji: '😭', color: 'bg-red-600', label: 'Muy intenso' },
    { level: 9, emoji: '🤯', color: 'bg-red-700', label: 'Insoportable' },
    { level: 10, emoji: '💀', color: 'bg-red-900', label: 'Peor imaginable' }
  ];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Nivel de Dolor (0-10)
      </label>
      
      <div className="grid grid-cols-6 gap-2">
        {painLevels.map((pain) => (
          <button
            key={pain.level}
            type="button"
            onClick={() => onChange(pain.level)}
            className={`
              relative p-2 rounded-lg border-2 transition-all duration-200 transform hover:scale-105
              ${value === pain.level 
                ? `${pain.color} border-gray-800 shadow-lg scale-105` 
                : 'bg-white border-gray-300 hover:border-gray-400'
              }
            `}
            title={pain.label}
          >
            <div className="text-2xl text-center">{pain.emoji}</div>
            <div className={`text-xs font-medium mt-1 ${
              value === pain.level ? 'text-white' : 'text-gray-700'
            }`}>
              {pain.level}
            </div>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{painLevels[value]?.emoji}</span>
          <div>
            <div className="font-medium text-gray-900">
              Nivel {value}: {painLevels[value]?.label}
            </div>
            <div className="text-xs text-gray-500">
              {value <= 3 && 'Dolor manejable'}
              {(value >= 4 && value <= 6) && 'Requiere atención médica'}
              {value >= 7 && 'Emergencia médica inmediata'}
            </div>
          </div>
        </div>
        <div className={`w-12 h-12 ${painLevels[value]?.color} rounded-full flex items-center justify-center`}>
          <span className="text-white font-bold text-lg">{value}</span>
        </div>
      </div>
    </div>
  );
};

export default PainScaleSelector;
