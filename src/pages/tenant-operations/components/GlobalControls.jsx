import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const GlobalControls = ({ onRefreshChange, onFiltersChange, onExport, onAddTenant }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [refreshInterval, setRefreshInterval] = useState('60');
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const moduleOptions = [
    { value: 'all', label: 'Todos los Módulos' },
    { value: 'invoicing', label: 'Facturación Electrónica' },
    { value: 'inventory', label: 'Gestión de Inventario' },
    { value: 'crm', label: 'CRM y Ventas' },
    { value: 'reports', label: 'Reportes y Analytics' },
    { value: 'whatsapp', label: 'WhatsApp Business' },
    { value: 'payments', label: 'Procesamiento de Pagos' }
  ];

  const refreshOptions = [
    { value: '30', label: '30 segundos' },
    { value: '60', label: '1 minuto' },
    { value: '120', label: '2 minutos' },
    { value: '300', label: '5 minutos' },
    { value: 'manual', label: 'Manual' }
  ];

  const handleSearchChange = (e) => {
    const value = e?.target?.value;
    setSearchTerm(value);
    if (onFiltersChange) {
      onFiltersChange({ search: value, module: selectedModule });
    }
  };

  const handleModuleChange = (value) => {
    setSelectedModule(value);
    if (onFiltersChange) {
      onFiltersChange({ search: searchTerm, module: value });
    }
  };

  const handleRefreshIntervalChange = (value) => {
    setRefreshInterval(value);
    const isAuto = value !== 'manual';
    setIsAutoRefresh(isAuto);
    
    if (onRefreshChange) {
      onRefreshChange({
        interval: isAuto ? parseInt(value) * 1000 : null,
        isAuto
      });
    }
  };

  const handleManualRefresh = () => {
    setLastRefresh(new Date());
    if (onRefreshChange) {
      onRefreshChange({ manual: true });
    }
  };

  const formatLastRefresh = (date) => {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(diff / 60000);
    
    if (seconds < 60) return `hace ${seconds}s`;
    if (minutes < 60) return `hace ${minutes}m`;
    return date?.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="bg-card border rounded-lg p-6 shadow-neumorphic-outset mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Section - Search and Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
          <div className="flex-1 min-w-0 max-w-md">
            <Input
              type="search"
              placeholder="Buscar tenants por nombre o email..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full"
            />
          </div>
          
          <div className="w-full sm:w-64">
            <Select
              options={moduleOptions}
              value={selectedModule}
              onChange={handleModuleChange}
              placeholder="Filtrar por módulo"
            />
          </div>
        </div>

        {/* Right Section - Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Auto-refresh Controls */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Icon 
                name={isAutoRefresh ? "Play" : "Pause"} 
                size={16} 
                className={isAutoRefresh ? "text-success" : "text-muted-foreground"} 
              />
              <span className="text-sm text-muted-foreground">
                Auto-actualización
              </span>
            </div>
            
            <div className="w-32">
              <Select
                options={refreshOptions}
                value={refreshInterval}
                onChange={handleRefreshIntervalChange}
              />
            </div>
          </div>

          {/* Manual Refresh Button */}
          <Button
            variant="outline"
            onClick={handleManualRefresh}
            iconName="RefreshCw"
            iconPosition="left"
          >
            Actualizar
          </Button>

          {/* Export Button */}
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={onAddTenant}
              iconName="Building"
              iconPosition="left"
            >
              Nueva Empresa
            </Button>
            <Button
              variant="default"
              onClick={onExport}
              iconName="Download"
              iconPosition="left"
            >
              Exportar
            </Button>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-6 pt-4 border-t border-border">
        <div className="flex items-center space-x-6 text-sm text-muted-foreground">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span>Sistema operativo</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Icon name="Clock" size={14} />
            <span>Última actualización: {formatLastRefresh(lastRefresh)}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Icon name="Database" size={14} />
            <span>Conectado a base de datos</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center space-x-6 mt-4 sm:mt-0 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span className="text-muted-foreground">Activos:</span>
            <span className="font-medium text-foreground">156</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-warning rounded-full" />
            <span className="text-muted-foreground">Advertencias:</span>
            <span className="font-medium text-foreground">8</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-error rounded-full" />
            <span className="text-muted-foreground">Críticos:</span>
            <span className="font-medium text-foreground">2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalControls;
