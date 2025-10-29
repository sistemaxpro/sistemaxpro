import React from 'react';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const FilterControls = ({ filters, onFilterChange, onExport, onRefresh }) => {
  const moduleCategories = [
    { value: 'all', label: 'Todas las categorías' },
    { value: 'billing', label: 'Facturación y Pagos' },
    { value: 'communication', label: 'Comunicación' },
    { value: 'analytics', label: 'Análisis y Reportes' },
    { value: 'compliance', label: 'Cumplimiento' },
    { value: 'integration', label: 'Integraciones' },
    { value: 'security', label: 'Seguridad' }
  ];

  const tenantSegments = [
    { value: 'all', label: 'Todos los segmentos' },
    { value: 'enterprise', label: 'Empresarial' },
    { value: 'business', label: 'Negocios' },
    { value: 'startup', label: 'Startups' },
    { value: 'individual', label: 'Individual' }
  ];

  const timeRanges = [
    { value: '7d', label: 'Últimos 7 días' },
    { value: '30d', label: 'Últimos 30 días' },
    { value: '90d', label: 'Últimos 3 meses' },
    { value: '6m', label: 'Últimos 6 meses' },
    { value: '12m', label: 'Últimos 12 meses' },
    { value: 'custom', label: 'Rango personalizado' }
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Select
            label="Categoría de Módulo"
            options={moduleCategories}
            value={filters?.category}
            onChange={(value) => onFilterChange('category', value)}
            className="w-full sm:w-48"
          />
          
          <Select
            label="Segmento de Tenant"
            options={tenantSegments}
            value={filters?.segment}
            onChange={(value) => onFilterChange('segment', value)}
            className="w-full sm:w-48"
          />
          
          <Select
            label="Período de Tiempo"
            options={timeRanges}
            value={filters?.timeRange}
            onChange={(value) => onFilterChange('timeRange', value)}
            className="w-full sm:w-48"
          />
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            iconName="RefreshCw"
            iconPosition="left"
            onClick={onRefresh}
          >
            Actualizar
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
            onClick={onExport}
          >
            Exportar
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            iconName="Settings"
            onClick={() => console.log('Configurar filtros avanzados')}
          />
        </div>
      </div>
      {/* Quick Filters */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center space-x-2 mb-3">
          <Icon name="Filter" size={16} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Filtros rápidos:</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full hover:bg-muted/80 transition-colors">
            Módulos nuevos (últimos 30 días)
          </button>
          <button className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full hover:bg-muted/80 transition-colors">
            Alto crecimiento (&gt;20%)
          </button>
          <button className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full hover:bg-muted/80 transition-colors">
            Baja adopción (&lt;10%)
          </button>
          <button className="px-3 py-1 text-xs bg-muted text-muted-foreground rounded-full hover:bg-muted/80 transition-colors">
            Críticos para ingresos
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterControls;