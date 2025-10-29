import React from 'react';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const FilterControls = ({ 
  dateRange, 
  onDateRangeChange, 
  currency, 
  onCurrencyChange, 
  comparisonMode, 
  onComparisonToggle,
  onExport,
  className = '' 
}) => {
  const dateRangeOptions = [
    { value: '30d', label: 'Últimos 30 días' },
    { value: '90d', label: 'Últimos 90 días' },
    { value: '6m', label: 'Últimos 6 meses' },
    { value: '12m', label: 'Últimos 12 meses' },
    { value: 'ytd', label: 'Año hasta la fecha' },
    { value: 'custom', label: 'Rango personalizado' }
  ];

  const currencyOptions = [
    { value: 'PYG', label: '₲ Guaraníes (PYG)' },
    { value: 'USD', label: '$ Dólares (USD)' },
    { value: 'BRL', label: 'R$ Reales (BRL)' }
  ];

  return (
    <div className={`bg-card border border-border rounded-lg p-4 ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
        {/* Left Section - Filters */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="min-w-0 flex-1 sm:w-48">
            <Select
              label="Período de tiempo"
              options={dateRangeOptions}
              value={dateRange}
              onChange={onDateRangeChange}
              className="w-full"
            />
          </div>
          
          <div className="min-w-0 flex-1 sm:w-40">
            <Select
              label="Moneda"
              options={currencyOptions}
              value={currency}
              onChange={onCurrencyChange}
              className="w-full"
            />
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
          <Button
            variant={comparisonMode ? "default" : "outline"}
            onClick={onComparisonToggle}
            iconName="BarChart3"
            iconPosition="left"
            className="w-full sm:w-auto"
          >
            {comparisonMode ? 'Modo Normal' : 'Comparar Períodos'}
          </Button>
          
          <Button
            variant="outline"
            onClick={onExport}
            iconName="Download"
            iconPosition="left"
            className="w-full sm:w-auto"
          >
            Exportar Reporte
          </Button>
        </div>
      </div>
      {/* Comparison Period Selector */}
      {comparisonMode && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            <span className="text-sm font-medium text-foreground">Comparar con:</span>
            <Select
              options={[
                { value: 'previous', label: 'Período anterior' },
                { value: 'year_ago', label: 'Mismo período año anterior' },
                { value: 'custom_compare', label: 'Período personalizado' }
              ]}
              value="previous"
              onChange={() => {}}
              className="w-full sm:w-48"
            />
          </div>
        </div>
      )}
      {/* Quick Filters */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center space-x-2 mb-3">
          <Icon name="Filter" size={16} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Filtros rápidos:</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Solo empresas', active: false },
            { label: 'Solo PyMEs', active: true },
            { label: 'Nuevos clientes', active: false },
            { label: 'Clientes en riesgo', active: false },
            { label: 'Alto valor', active: false }
          ]?.map((filter, index) => (
            <button
              key={index}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter?.active
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {filter?.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterControls;