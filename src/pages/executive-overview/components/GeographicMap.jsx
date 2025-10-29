import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const GeographicMap = ({ regions, className = '' }) => {
  const [selectedRegion, setSelectedRegion] = useState(null);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })?.format(value);
  };

  const getPerformanceColor = (performance) => {
    if (performance >= 80) return 'bg-success';
    if (performance >= 60) return 'bg-accent';
    if (performance >= 40) return 'bg-warning';
    return 'bg-error';
  };

  return (
    <div className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Distribución Geográfica de Ingresos</h3>
          <p className="text-sm text-muted-foreground">Rendimiento por región y penetración de mercado</p>
        </div>
        <div className="flex items-center space-x-2">
          <Icon name="Map" size={20} className="text-primary" />
          <select className="text-sm border border-border rounded px-2 py-1 bg-input">
            <option>Últimos 30 días</option>
            <option>Últimos 90 días</option>
            <option>Último año</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Visualization */}
        <div className="lg:col-span-2">
          <div className="relative bg-muted/30 rounded-lg p-4 h-80">
            <iframe
              width="100%"
              height="100%"
              loading="lazy"
              title="Mapa de Paraguay - Distribución de Ingresos"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.google.com/maps?q=-23.442503,-58.443832&z=6&output=embed"
              className="rounded-lg"
            />
            
            {/* Overlay markers for regions */}
            <div className="absolute inset-0 pointer-events-none">
              {regions?.map((region, index) => (
                <div
                  key={region?.id}
                  className={`absolute w-4 h-4 rounded-full ${getPerformanceColor(region?.performance)} opacity-80 pointer-events-auto cursor-pointer hover:scale-125 transition-transform`}
                  style={{
                    left: `${20 + (index * 15)}%`,
                    top: `${30 + (index * 10)}%`
                  }}
                  onClick={() => setSelectedRegion(region)}
                  title={`${region?.name}: ${formatCurrency(region?.revenue)}`}
                />
              ))}
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex items-center justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success rounded-full" />
              <span className="text-xs text-muted-foreground">Alto (80%+)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-accent rounded-full" />
              <span className="text-xs text-muted-foreground">Medio (60-79%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-warning rounded-full" />
              <span className="text-xs text-muted-foreground">Bajo (40-59%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-error rounded-full" />
              <span className="text-xs text-muted-foreground">Crítico (&lt;40%)</span>
            </div>
          </div>
        </div>

        {/* Regional Statistics */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">Estadísticas Regionales</h4>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {regions?.map((region) => (
              <div
                key={region?.id}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  selectedRegion?.id === region?.id
                    ? 'border-primary bg-primary/5' :'border-border hover:border-border/80'
                }`}
                onClick={() => setSelectedRegion(region)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">{region?.name}</span>
                  <div className={`w-2 h-2 rounded-full ${getPerformanceColor(region?.performance)}`} />
                </div>
                
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Ingresos:</span>
                    <span className="font-medium">{formatCurrency(region?.revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Inquilinos:</span>
                    <span className="font-medium">{region?.tenants}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Crecimiento:</span>
                    <span className={`font-medium ${region?.growth >= 0 ? 'text-success' : 'text-error'}`}>
                      {region?.growth >= 0 ? '+' : ''}{region?.growth}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {selectedRegion && (
            <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h5 className="text-sm font-medium text-foreground mb-2">{selectedRegion?.name}</h5>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Penetración de mercado:</span>
                  <span className="font-medium">{selectedRegion?.marketPenetration}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ARPU promedio:</span>
                  <span className="font-medium">{formatCurrency(selectedRegion?.avgARPU)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tasa de churn:</span>
                  <span className="font-medium">{selectedRegion?.churnRate}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GeographicMap;