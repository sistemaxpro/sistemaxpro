import React, { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Icon from '../../../components/AppIcon';

const ModuleBubbleChart = ({ data, onModuleClick }) => {
  const [selectedModule, setSelectedModule] = useState(null);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-4 shadow-neumorphic-elevated">
          <h4 className="font-semibold text-popover-foreground mb-2">{data?.name}</h4>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">
              Frecuencia de Uso: <span className="text-popover-foreground font-medium">{data?.usage}%</span>
            </p>
            <p className="text-muted-foreground">
              Impacto en Ingresos: <span className="text-popover-foreground font-medium">₲{data?.revenue?.toLocaleString()}</span>
            </p>
            <p className="text-muted-foreground">
              Usuarios Activos: <span className="text-popover-foreground font-medium">{data?.users?.toLocaleString()}</span>
            </p>
            <p className="text-muted-foreground">
              Madurez: <span className={`font-medium ${
                data?.maturity === 'Alta' ? 'text-success' : 
                data?.maturity === 'Media' ? 'text-warning' : 'text-error'
              }`}>{data?.maturity}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const getColor = (maturity) => {
    switch (maturity) {
      case 'Alta': return '#059669';
      case 'Media': return '#D97706';
      case 'Baja': return '#DC2626';
      default: return '#64748B';
    }
  };

  const handleClick = (data) => {
    setSelectedModule(data);
    onModuleClick && onModuleClick(data);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Análisis de Módulos</h3>
          <p className="text-sm text-muted-foreground">Uso vs Impacto en Ingresos</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-success"></div>
            <span className="text-xs text-muted-foreground">Alta Madurez</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-warning"></div>
            <span className="text-xs text-muted-foreground">Media Madurez</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-error"></div>
            <span className="text-xs text-muted-foreground">Baja Madurez</span>
          </div>
        </div>
      </div>
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              type="number" 
              dataKey="usage" 
              name="Frecuencia de Uso (%)"
              domain={[0, 100]}
              stroke="var(--color-muted-foreground)"
            />
            <YAxis 
              type="number" 
              dataKey="revenue" 
              name="Impacto en Ingresos"
              stroke="var(--color-muted-foreground)"
            />
            <Tooltip content={<CustomTooltip />} />
            <Scatter 
              data={data} 
              onClick={handleClick}
              cursor="pointer"
            >
              {data?.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getColor(entry?.maturity)}
                  r={Math.sqrt(entry?.users) / 10}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      {selectedModule && (
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">{selectedModule?.name}</h4>
              <p className="text-sm text-muted-foreground">Módulo seleccionado para análisis detallado</p>
            </div>
            <button 
              onClick={() => setSelectedModule(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icon name="X" size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleBubbleChart;