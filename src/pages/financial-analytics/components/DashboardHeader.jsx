import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const DashboardHeader = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [selectedCurrency, setSelectedCurrency] = useState('pyg');
  const [comparisonMode, setComparisonMode] = useState('mom');

  const periodOptions = [
    { value: 'current-month', label: 'Octubre 2024' },
    { value: 'last-month', label: 'Septiembre 2024' },
    { value: 'current-quarter', label: 'Q4 2024' },
    { value: 'last-quarter', label: 'Q3 2024' },
    { value: 'current-year', label: '2024' },
    { value: 'last-year', label: '2023' },
    { value: 'custom', label: 'Período Personalizado' }
  ];

  const currencyOptions = [
    { value: 'pyg', label: 'PYG (Guaraníes)', description: 'Moneda principal' },
    { value: 'usd', label: 'USD (Dólares)', description: 'Tasa: 1 USD = 7,350 PYG' },
    { value: 'brl', label: 'BRL (Reales)', description: 'Tasa: 1 BRL = 1,280 PYG' }
  ];

  const comparisonOptions = [
    { value: 'mom', label: 'Mes a Mes (MoM)' },
    { value: 'qoq', label: 'Trimestre a Trimestre (QoQ)' },
    { value: 'yoy', label: 'Año a Año (YoY)' }
  ];

  const exchangeRates = {
    usd: 7350,
    brl: 1280,
    pyg: 1
  };

  const getCurrencySymbol = (currency) => {
    switch (currency) {
      case 'usd': return '$';
      case 'brl': return 'R$';
      case 'pyg': return '₲';
      default: return '₲';
    }
  };

  const handleExport = () => {
    // Handle export functionality
    console.log('Exporting financial report...');
  };

  const handleRefresh = () => {
    // Handle refresh functionality
    console.log('Refreshing dashboard data...');
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        {/* Left Section - Title and Description */}
        <div className="mb-6 lg:mb-0">
          <div className="flex items-center space-x-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Icon name="DollarSign" size={24} color="white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Análisis Financiero</h1>
              <p className="text-sm text-muted-foreground">
                Dashboard integral de ingresos, facturación y cumplimiento SIFEN
              </p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="flex items-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
              <span className="text-sm text-muted-foreground">
                Datos actualizados: 25/10/2024, 21:27
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Shield" size={16} className="text-success" />
              <span className="text-sm text-success font-medium">
                SIFEN: 99.2% cumplimiento
              </span>
            </div>
          </div>
        </div>

        {/* Right Section - Controls */}
        <div className="flex flex-col space-y-4 lg:space-y-0 lg:flex-row lg:items-center lg:space-x-4">
          {/* Period Selector */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Período Fiscal
            </label>
            <Select
              options={periodOptions}
              value={selectedPeriod}
              onChange={setSelectedPeriod}
              className="w-48"
            />
          </div>

          {/* Currency Selector */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Moneda
            </label>
            <Select
              options={currencyOptions}
              value={selectedCurrency}
              onChange={setSelectedCurrency}
              className="w-56"
            />
          </div>

          {/* Comparison Mode */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Comparación
            </label>
            <Select
              options={comparisonOptions}
              value={comparisonMode}
              onChange={setComparisonMode}
              className="w-48"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-end space-x-2">
            <Button variant="outline" onClick={handleRefresh}>
              <Icon name="RefreshCw" size={16} />
              Actualizar
            </Button>
            <Button variant="default" onClick={handleExport}>
              <Icon name="Download" size={16} />
              Exportar
            </Button>
          </div>
        </div>
      </div>
      {/* Exchange Rate Info */}
      {selectedCurrency !== 'pyg' && (
        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Icon name="TrendingUp" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">
                Tipo de Cambio Actual:
              </span>
              <span className="text-sm text-muted-foreground">
                1 {selectedCurrency?.toUpperCase()} = ₲ {exchangeRates?.[selectedCurrency]?.toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Actualizado: 25/10/2024, 21:00 • Fuente: BCP
            </div>
          </div>
        </div>
      )}
      {/* Filter Summary */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Filtros activos:</span>
          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
            {periodOptions?.find(p => p?.value === selectedPeriod)?.label}
          </span>
          <span className="px-2 py-1 bg-accent/10 text-accent rounded-full text-xs font-medium">
            {getCurrencySymbol(selectedCurrency)} {currencyOptions?.find(c => c?.value === selectedCurrency)?.label?.split(' ')?.[0]}
          </span>
          <span className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-medium">
            {comparisonOptions?.find(c => c?.value === comparisonMode)?.label}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;