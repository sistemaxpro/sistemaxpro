import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const UsageHeatmap = ({ data, onCellClick }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [hoveredCell, setHoveredCell] = useState(null);

  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getIntensityColor = (value) => {
    if (value === 0) return 'bg-muted';
    if (value <= 25) return 'bg-blue-100';
    if (value <= 50) return 'bg-blue-200';
    if (value <= 75) return 'bg-blue-400';
    return 'bg-blue-600';
  };

  const getIntensityText = (value) => {
    if (value === 0) return 'Sin actividad';
    if (value <= 25) return 'Actividad baja';
    if (value <= 50) return 'Actividad moderada';
    if (value <= 75) return 'Actividad alta';
    return 'Actividad muy alta';
  };

  const handleCellClick = (day, hour, value) => {
    onCellClick && onCellClick({ day, hour, value, period: selectedPeriod });
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Matriz de Actividad</h3>
          <p className="text-sm text-muted-foreground">Patrones de uso por día y hora</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedPeriod('week')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              selectedPeriod === 'week' ?'bg-primary text-primary-foreground' :'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Semana
          </button>
          <button
            onClick={() => setSelectedPeriod('month')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              selectedPeriod === 'month' ?'bg-primary text-primary-foreground' :'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Mes
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-full">
          {/* Hour labels */}
          <div className="flex mb-2">
            <div className="w-12"></div>
            {hours?.map(hour => (
              <div key={hour} className="w-6 text-xs text-muted-foreground text-center">
                {hour}
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          {days?.map((day, dayIndex) => (
            <div key={day} className="flex items-center mb-1">
              <div className="w-12 text-xs text-muted-foreground text-right pr-2">
                {day}
              </div>
              {hours?.map(hour => {
                const cellData = data?.find(d => d?.day === dayIndex && d?.hour === hour);
                const value = cellData ? cellData?.value : 0;
                
                return (
                  <div
                    key={`${day}-${hour}`}
                    className={`w-6 h-6 mr-0.5 rounded-sm cursor-pointer transition-all duration-200 hover:scale-110 ${getIntensityColor(value)}`}
                    onClick={() => handleCellClick(day, hour, value)}
                    onMouseEnter={() => setHoveredCell({ day, hour, value })}
                    onMouseLeave={() => setHoveredCell(null)}
                    title={`${day} ${hour}:00 - ${getIntensityText(value)} (${value}%)`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {/* Legend */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">Menos</span>
          <div className="flex space-x-1">
            <div className="w-3 h-3 bg-muted rounded-sm"></div>
            <div className="w-3 h-3 bg-blue-100 rounded-sm"></div>
            <div className="w-3 h-3 bg-blue-200 rounded-sm"></div>
            <div className="w-3 h-3 bg-blue-400 rounded-sm"></div>
            <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
          </div>
          <span className="text-xs text-muted-foreground">Más</span>
        </div>

        {hoveredCell && (
          <div className="text-xs text-muted-foreground">
            {hoveredCell?.day} {hoveredCell?.hour}:00 - {hoveredCell?.value}% actividad
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-center space-x-4">
        <button className="flex items-center space-x-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Icon name="Filter" size={16} />
          <span>Filtrar por tenant</span>
        </button>
        <button className="flex items-center space-x-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Icon name="Users" size={16} />
          <span>Filtrar por rol</span>
        </button>
        <button className="flex items-center space-x-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Icon name="Download" size={16} />
          <span>Exportar datos</span>
        </button>
      </div>
    </div>
  );
};

export default UsageHeatmap;