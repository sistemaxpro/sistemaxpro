import React, { useState, useEffect } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { getAvailableTenants } from '../../../services/globalUserService';

export default function UserFilters({ filters, onFilterChange, stats }) {
  const [showFilters, setShowFilters] = useState(false);
  const [tenants, setTenants] = useState([]);

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    try {
      const data = await getAvailableTenants();
      setTenants(data || []);
    } catch (error) {
      console.error('Error loading tenants:', error);
    }
  };

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' }, 
    { value: 'member', label: 'Member' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'pending', label: 'Pending' }
  ];

  const tenantOptions = [
    { value: 'all', label: 'All Tenants' },
    ...(tenants?.map(tenant => ({
      value: tenant?.id,
      label: tenant?.name
    })) || [])
  ];

  const activeFilterCount = Object.values(filters || {})?.filter(value => value !== 'all')?.length;

  const clearFilters = () => {
    onFilterChange?.('role', 'all');
    onFilterChange?.('status', 'all');
    onFilterChange?.('tenant', 'all');
  };

  const FilterSelect = ({ label, value, options, onChange }) => (
    <div className="relative">
      <label className="block text-xs font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange?.(e?.target?.value)}
          className="appearance-none w-full bg-white border border-gray-300 rounded-md py-2 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {options?.map(option => (
            <option key={option?.value} value={option?.value}>
              {option?.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );

  return (
    <div className="flex items-center space-x-4">
      {/* Filter Toggle Button */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
          activeFilterCount > 0 || showFilters
            ? 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100' :'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
        }`}
      >
        <Filter className="h-4 w-4 mr-2" />
        Filters
        {activeFilterCount > 0 && (
          <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-blue-600 rounded-full">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Quick Status Filters */}
      <div className="hidden md:flex items-center space-x-2">
        <button
          onClick={() => onFilterChange?.('status', filters?.status === 'active' ? 'all' : 'active')}
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            filters?.status === 'active' ?'bg-green-100 text-green-800' :'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Active ({stats?.activeUsers || 0})
        </button>
        
        <button
          onClick={() => onFilterChange?.('status', filters?.status === 'pending' ? 'all' : 'pending')}
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            filters?.status === 'pending' ?'bg-yellow-100 text-yellow-800' :'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Pending ({stats?.pendingUsers || 0})
        </button>
        
        <button
          onClick={() => onFilterChange?.('status', filters?.status === 'inactive' ? 'all' : 'inactive')}
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            filters?.status === 'inactive' ?'bg-gray-100 text-gray-800' :'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Inactive ({stats?.inactiveUsers || 0})
        </button>
      </div>

      {/* Clear Filters Button */}
      {activeFilterCount > 0 && (
        <button
          onClick={clearFilters}
          className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700"
        >
          <X className="h-3 w-3 mr-1" />
          Clear
        </button>
      )}

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900">Advanced Filters</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <FilterSelect
              label="Role"
              value={filters?.role || 'all'}
              options={roleOptions}
              onChange={(value) => onFilterChange?.('role', value)}
            />
            
            <FilterSelect
              label="Status"
              value={filters?.status || 'all'}
              options={statusOptions}
              onChange={(value) => onFilterChange?.('status', value)}
            />
            
            <FilterSelect
              label="Tenant"
              value={filters?.tenant || 'all'}
              options={tenantOptions}
              onChange={(value) => onFilterChange?.('tenant', value)}
            />
          </div>
          
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear all filters
            </button>
            
            <button
              onClick={() => setShowFilters(false)}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}