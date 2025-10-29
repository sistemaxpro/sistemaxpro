import React from 'react';
import { MagnifyingGlassIcon, FunnelIcon, ArrowsUpDownIcon } from '@heroicons/react/24/outline';
import Button from '../../../components/ui/Button';

const TenantFilters = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  planFilter,
  onPlanChange,
  statusOptions = [],
  planOptions = [],
  onClearFilters,
}) => {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex-1 relative">
        <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder="Buscar por empresa, RUC o razón social"
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <FunnelIcon className="h-5 w-5 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(event) => onStatusChange?.(event.target.value)}
            className="bg-transparent text-sm focus:outline-none"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <ArrowsUpDownIcon className="h-5 w-5 text-gray-500" />
          <select
            value={planFilter}
            onChange={(event) => onPlanChange?.(event.target.value)}
            className="bg-transparent text-sm focus:outline-none"
          >
            {planOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <Button variant="outline" iconName="ArrowPath" iconPosition="left" onClick={onClearFilters}>
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
};

export default TenantFilters;
