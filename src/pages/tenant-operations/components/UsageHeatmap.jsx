import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const UsageHeatmap = ({ onCellClick }) => {
  const [selectedModule, setSelectedModule] = useState('all');
  const [viewMode, setViewMode] = useState('daily'); // daily, weekly, monthly

  const modules = [
    { id: 'all', name: 'Todos los Módulos', color: '#2563EB' },
    { id: 'invoicing', name: 'Facturación', color: '#059669' },
    { id: 'inventory', name: 'Inventario', color: '#D97706' },
    { id: 'crm', name: 'CRM', color: '#DC2626' },
    { id: 'reports', name: 'Reportes', color: '#7C3AED' },
    { id: 'whatsapp', name: 'WhatsApp', color: '#059669' }
  ];

  const generateHeatmapData = () => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const hours = Array.from({ length: 24 }, (_, i) => i);
    
    return days?.map(day => ({
      day,
      hours: hours?.map(hour => ({
        hour,
        intensity: Math.random(),
        users: Math.floor(Math.random() * 150) + 10,
        module: selectedModule
      }))
    }));
  };

  const [heatmapData] = useState(generateHeatmapData());

  const getIntensityColor = (intensity) => {
    if (intensity < 0.2) return 'bg-muted';
    if (intensity < 0.4) return 'bg-primary/20';
    if (intensity < 0.6) return 'bg-primary/40';
    if (intensity < 0.8) return 'bg-primary/60';
    return 'bg-primary/80';
  };

  const handleCellClick = (day, hour, data) => {
    if (onCellClick) {
      onCellClick({
        day,
        hour,
        users: data?.users,
        module: selectedModule,
        timestamp: new Date(2025, 9, 25, hour, 0)
      });
    }
  };

  return (
    <div className="bg-card border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Mapa de Calor de Actividad</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Patrones de uso diario por módulo - Última semana
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e?.target?.value)}
            className="px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {modules?.map(module => (
              <option key={module.id} value={module.id}>
                {module.name}
              </option>
            ))}
          </select>
          
          <button className="p-2 bg-background border border-border rounded-lg hover:bg-muted transition-colors">
            <Icon name="RefreshCw" size={16} />
          </button>
        </div>
      </div>
      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Hour Labels */}
          <div className="flex mb-2">
            <div className="w-12"></div>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} className="flex-1 text-xs text-muted-foreground text-center min-w-[30px]">
                {i?.toString()?.padStart(2, '0')}
              </div>
            ))}
          </div>

          {/* Heatmap Rows */}
          {heatmapData?.map((dayData, dayIndex) => (
            <div key={dayData?.day} className="flex items-center mb-1">
              <div className="w-12 text-xs font-medium text-muted-foreground text-right pr-2">
                {dayData?.day}
              </div>
              {dayData?.hours?.map((hourData, hourIndex) => (
                <div
                  key={`${dayIndex}-${hourIndex}`}
                  className={`flex-1 h-8 min-w-[30px] mx-0.5 rounded cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-sm ${getIntensityColor(hourData?.intensity)}`}
                  onClick={() => handleCellClick(dayData?.day, hourData?.hour, hourData)}
                  title={`${dayData?.day} ${hourData?.hour}:00 - ${hourData?.users} usuarios activos`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* Legend */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <span className="text-xs text-muted-foreground">Menos actividad</span>
          <div className="flex items-center space-x-1">
            {[0.1, 0.3, 0.5, 0.7, 0.9]?.map((intensity, index) => (
              <div
                key={index}
                className={`w-4 h-4 rounded ${getIntensityColor(intensity)}`}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">Más actividad</span>
        </div>
        
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <Icon name="Clock" size={14} />
          <span>Actualizado hace 5 min</span>
        </div>
      </div>
    </div>
  );
};

export default UsageHeatmap;