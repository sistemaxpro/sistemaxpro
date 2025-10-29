import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const ContactFilters = ({ 
  filters = {}, 
  onFiltersChange, 
  onClose 
}) => {
  const contactTypes = [
    { value: 'all', label: 'Todos los tipos' },
    { value: 'client', label: 'Clientes' },
    { value: 'supplier', label: 'Proveedores' },
    { value: 'employee', label: 'Empleados' },
    { value: 'lead', label: 'Prospectos' },
    { value: 'other', label: 'Otros' }
  ];

  const statusOptions = [
    { value: 'all', label: 'Todos los estados' },
    { value: 'active', label: 'Activos' },
    { value: 'inactive', label: 'Inactivos' },
    { value: 'archived', label: 'Archivados' }
  ];

  const sortOptions = [
    { field: 'created_at', order: 'desc', label: 'Más recientes' },
    { field: 'created_at', order: 'asc', label: 'Más antiguos' },
    { field: 'full_name', order: 'asc', label: 'Nombre (A-Z)' },
    { field: 'full_name', order: 'desc', label: 'Nombre (Z-A)' },
    { field: 'company_name', order: 'asc', label: 'Empresa (A-Z)' },
    { field: 'last_interaction_date', order: 'desc', label: 'Última interacción' },
    { field: 'next_followup_date', order: 'asc', label: 'Próximo seguimiento' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange?.(newFilters);
  };

  const handleSortChange = (value) => {
    const selectedSort = sortOptions?.find(option => 
      `${option?.field}_${option?.order}` === value
    );
    
    if (selectedSort) {
      const newFilters = {
        ...filters,
        sort_field: selectedSort?.field,
        sort_order: selectedSort?.order
      };
      onFiltersChange?.(newFilters);
    }
  };

  const resetFilters = () => {
    onFiltersChange?.({
      contact_type: 'all',
      status: 'all',
      assigned_to: 'all',
      sort_field: 'created_at',
      sort_order: 'desc'
    });
  };

  const hasActiveFilters = () => {
    return filters?.contact_type !== 'all' || 
           filters?.status !== 'all' || 
           filters?.assigned_to !== 'all';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border mb-6">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Filtros</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Contact Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Contacto
            </label>
            <select
              value={filters?.contact_type || 'all'}
              onChange={(e) => handleFilterChange('contact_type', e?.target?.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              {contactTypes?.map((type) => (
                <option key={type?.value} value={type?.value}>
                  {type?.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              value={filters?.status || 'all'}
              onChange={(e) => handleFilterChange('status', e?.target?.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              {statusOptions?.map((status) => (
                <option key={status?.value} value={status?.value}>
                  {status?.label}
                </option>
              ))}
            </select>
          </div>

          {/* Assigned To Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Asignado a
            </label>
            <select
              value={filters?.assigned_to || 'all'}
              onChange={(e) => handleFilterChange('assigned_to', e?.target?.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="all">Todos los usuarios</option>
              <option value="me">Mis contactos</option>
              <option value="unassigned">Sin asignar</option>
            </select>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ordenar por
            </label>
            <select
              value={`${filters?.sort_field || 'created_at'}_${filters?.sort_order || 'desc'}`}
              onChange={(e) => handleSortChange(e?.target?.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              {sortOptions?.map((sort) => (
                <option key={`${sort?.field}_${sort?.order}`} value={`${sort?.field}_${sort?.order}`}>
                  {sort?.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Actions */}
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-4">
            {hasActiveFilters() && (
              <button
                onClick={resetFilters}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Limpiar filtros
              </button>
            )}
            
            {hasActiveFilters() && (
              <div className="text-sm text-gray-500">
                Filtros activos aplicados
              </div>
            )}
          </div>

          <div className="text-sm text-gray-500">
            Presiona Enter para aplicar búsqueda
          </div>
        </div>
      </div>
      {/* Active Filters Summary */}
      {hasActiveFilters() && (
        <div className="px-6 py-3 bg-blue-50 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-blue-800">Filtros activos:</span>
            
            {filters?.contact_type !== 'all' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Tipo: {contactTypes?.find(t => t?.value === filters?.contact_type)?.label}
              </span>
            )}
            
            {filters?.status !== 'all' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Estado: {statusOptions?.find(s => s?.value === filters?.status)?.label}
              </span>
            )}
            
            {filters?.assigned_to !== 'all' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Asignación: {filters?.assigned_to === 'me' ? 'Mis contactos' : 'Sin asignar'}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactFilters;