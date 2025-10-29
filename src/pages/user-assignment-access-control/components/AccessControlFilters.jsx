import React from 'react';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  UsersIcon,
  BuildingOfficeIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import Icon from '../../../components/AppIcon';


const AccessControlFilters = ({ 
  searchTerm, 
  setSearchTerm, 
  filterType, 
  setFilterType,
  userCount = 0,
  assignmentCount = 0 
}) => {
  const filterOptions = [
    { value: 'all', label: 'All Users', icon: UsersIcon, color: 'text-gray-600' },
    { value: 'assigned', label: 'Assigned Users', icon: BuildingOfficeIcon, color: 'text-green-600' },
    { value: 'unassigned', label: 'Unassigned Users', icon: UsersIcon, color: 'text-orange-600' },
    { value: 'admin', label: 'Admin Users', icon: ChartBarIcon, color: 'text-red-600' },
    { value: 'member', label: 'Member Users', icon: UsersIcon, color: 'text-blue-600' }
  ];

  const getActiveFilterOption = () => {
    return filterOptions?.find(option => option?.value === filterType) || filterOptions?.[0];
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm?.(e?.target?.value)}
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Search users by name or email..."
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm?.('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            <span className="sr-only">Clear search</span>
            ×
          </button>
        )}
      </div>
      {/* Filter Buttons and Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-gray-400" />
          <div className="flex flex-wrap gap-2">
            {filterOptions?.map((option) => {
              const Icon = option?.icon;
              const isActive = filterType === option?.value;
              
              return (
                <button
                  key={option?.value}
                  onClick={() => setFilterType?.(option?.value)}
                  className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' :'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-blue-600' : option?.color}`} />
                  {option?.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-100 rounded-full"></div>
            <span>{userCount} user{userCount !== 1 ? 's' : ''} shown</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-100 rounded-full"></div>
            <span>{assignmentCount} assignment{assignmentCount !== 1 ? 's' : ''} active</span>
          </div>
        </div>
      </div>
      {/* Active Filter Indicator */}
      {(searchTerm || filterType !== 'all') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-blue-900">Active filters:</span>
              {searchTerm && (
                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                  Search: "{searchTerm}"
                </span>
              )}
              {filterType !== 'all' && (
                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                  {getActiveFilterOption()?.label}
                </span>
              )}
            </div>
            
            <button
              onClick={() => {
                setSearchTerm?.('');
                setFilterType?.('all');
              }}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Clear all
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessControlFilters;