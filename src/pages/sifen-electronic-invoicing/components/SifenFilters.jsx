import React, { useState, useEffect } from 'react';
import { Calendar, Filter, RefreshCw, Download, Building2 } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { sifenService } from '../../../utils/supabase';
import { useAuth } from '../../../hooks/useAuth';

const SifenFilters = ({ 
  onFilterChange, 
  onRefresh, 
  onExport,
  isLoading = false 
}) => {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    tenant: '',
    invoiceType: '',
    dateRange: 'last30',
    status: '',
    startDate: '',
    endDate: '',
    searchQuery: ''
  });
  const [companies, setCompanies] = useState([]);

  // Carga las empresas del usuario para el filtro de empresa
  useEffect(() => {
    if (user?.id) {
      loadCompanies();
    }
  }, [user?.id]);

  const loadCompanies = async () => {
    try {
      const { data: userCompanies, error } = await sifenService?.getUserCompanies(user?.id);
      if (!error && userCompanies) {
        setCompanies(userCompanies);
      }
    } catch (error) {
      console.error('Error al cargar empresas:', error);
    }
  };

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const resetFilters = () => {
    const defaultFilters = {
      tenant: '',
      invoiceType: '',
      dateRange: 'last30',
      status: '',
      startDate: '',
      endDate: '',
      searchQuery: ''
    };
    setFilters(defaultFilters);
    onFilterChange?.(defaultFilters);
  };

  const invoiceTypeOptions = [
    { value: '', label: 'Todos los tipos' },
    { value: 'factura_electronica', label: 'Factura electrónica' },
    { value: 'nota_credito', label: 'Nota de crédito' },
    { value: 'nota_debito', label: 'Nota de débito' },
    { value: 'factura_exportacion', label: 'Factura de exportación' }
  ];

  const dateRangeOptions = [
    { value: 'today', label: 'Hoy' },
    { value: 'last7', label: 'Últimos 7 días' },
    { value: 'last30', label: 'Últimos 30 días' },
    { value: 'last90', label: 'Últimos 90 días' },
    { value: 'custom', label: 'Rango personalizado' }
  ];

  const statusOptions = [
    { value: '', label: 'Todos los estados' },
    { value: 'borrador', label: 'Borrador' },
    { value: 'generado', label: 'Generado' },
    { value: 'firmado', label: 'Firmado' },
    { value: 'enviado', label: 'Enviado' },
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'aprobado', label: 'Aprobado' },
    { value: 'rechazado', label: 'Rechazado' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">Filtros</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
          >
            Restablecer
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
          >
            <Download className="h-4 w-4 mr-1" />
            Exportar
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Selector de empresa */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Building2 className="h-4 w-4 inline mr-1" />
            Empresa
          </label>
          <select
            value={filters?.tenant}
            onChange={(e) => handleFilterChange('tenant', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todas las empresas</option>
            {companies?.map(company => (
              <option key={company?.id} value={company?.id}>
                {company?.name} ({company?.ruc})
              </option>
            ))}
          </select>
        </div>

        {/* Filtro por tipo de comprobante */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de comprobante
          </label>
          <select
            value={filters?.invoiceType}
            onChange={(e) => handleFilterChange('invoiceType', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {invoiceTypeOptions?.map(option => (
              <option key={option?.value} value={option?.value}>
                {option?.label}
              </option>
            ))}
          </select>
        </div>

        {/* Selector de rango de fechas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Calendar className="h-4 w-4 inline mr-1" />
            Rango de fechas
          </label>
          <select
            value={filters?.dateRange}
            onChange={(e) => handleFilterChange('dateRange', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {dateRangeOptions?.map(option => (
              <option key={option?.value} value={option?.value}>
                {option?.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro por estado SIFEN */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado SIFEN
          </label>
          <select
            value={filters?.status}
            onChange={(e) => handleFilterChange('status', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions?.map(option => (
              <option key={option?.value} value={option?.value}>
                {option?.label}
              </option>
            ))}
          </select>
        </div>

        {/* Búsqueda por texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Búsqueda
          </label>
          <input
            type="text"
            placeholder="CDC, cliente o RUC..."
            value={filters?.searchQuery}
            onChange={(e) => handleFilterChange('searchQuery', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Rango de fechas personalizado */}
        {filters?.dateRange === 'custom' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Desde
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters?.startDate}
                  onChange={(e) => handleFilterChange('startDate', e?.target?.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hasta
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters?.endDate}
                  onChange={(e) => handleFilterChange('endDate', e?.target?.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Visualización de filtros activos */}
      {(filters?.tenant || filters?.invoiceType || filters?.status || filters?.searchQuery || (filters?.dateRange !== 'last30')) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-gray-700">Filtros activos:</span>

            {filters?.tenant && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                Empresa: {companies?.find(c => c?.id === filters?.tenant)?.name || filters?.tenant}
                <button
                  onClick={() => handleFilterChange('tenant', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters?.invoiceType && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                Tipo: {invoiceTypeOptions?.find(opt => opt?.value === filters?.invoiceType)?.label}
                <button
                  onClick={() => handleFilterChange('invoiceType', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters?.status && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                Estado: {statusOptions?.find(opt => opt?.value === filters?.status)?.label}
                <button
                  onClick={() => handleFilterChange('status', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters?.searchQuery && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                Búsqueda: {filters?.searchQuery}
                <button
                  onClick={() => handleFilterChange('searchQuery', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters?.dateRange !== 'last30' && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                Fecha: {dateRangeOptions?.find(opt => opt?.value === filters?.dateRange)?.label}
                <button
                  onClick={() => handleFilterChange('dateRange', 'last30')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
      
      {/* Información de validación de períodos SIFEN */}
      <div className="mt-4 p-3 bg-blue-50 rounded-md">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Calendar className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-800">
              Validación de períodos SIFEN
            </h4>
            <p className="text-sm text-blue-700 mt-1">
              Los documentos se validan conforme a los períodos regulatorios definidos por el SIFEN. Período actual:
              <span className="font-semibold ml-1">{new Date()?.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SifenFilters;
