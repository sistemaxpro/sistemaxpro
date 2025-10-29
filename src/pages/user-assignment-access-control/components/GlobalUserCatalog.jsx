import React, { useState } from 'react';
import { UserIcon, EnvelopeIcon, CheckIcon, ShieldCheckIcon, EyeIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const GlobalUserCatalog = ({ 
  users = [], 
  assignments = [], 
  selectedUsers = [], 
  onUserSelect,
  onViewAssignments 
}) => {
  const [sortField, setSortField] = useState('full_name');
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getUserAssignmentSummary = (userId) => {
    const userAssignments = assignments?.filter(a => a?.user_id === userId && a?.is_active) || [];
    const roleCount = {
      admin: userAssignments?.filter(a => a?.role === 'admin')?.length || 0,
      owner: userAssignments?.filter(a => a?.role === 'owner')?.length || 0,
      member: userAssignments?.filter(a => a?.role === 'member')?.length || 0
    };
    
    return {
      total: userAssignments?.length || 0,
      roles: roleCount,
      tenants: userAssignments?.map(a => a?.companies?.name)?.filter(Boolean) || []
    };
  };

  const getUserStatusBadge = (userId) => {
    const summary = getUserAssignmentSummary(userId);
    
    if (summary?.total === 0) {
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
          <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
          Unassigned
        </span>
      );
    }

    if (summary?.roles?.admin > 0 || summary?.roles?.owner > 0) {
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
          <ShieldCheckIcon className="w-3 h-3 mr-1" />
          Privileged
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
        <CheckIcon className="w-3 h-3 mr-1" />
        Active
      </span>
    );
  };

  const handleUserSelection = (user) => {
    const isSelected = selectedUsers?.some(u => u?.id === user?.id);
    
    if (isSelected) {
      onUserSelect?.(selectedUsers?.filter(u => u?.id !== user?.id) || []);
    } else {
      onUserSelect?.([...(selectedUsers || []), user]);
    }
  };

  const sortedUsers = [...(users || [])]?.sort((a, b) => {
    let aValue, bValue;
    
    switch (sortField) {
      case 'full_name':
        aValue = a?.full_name || '';
        bValue = b?.full_name || '';
        break;
      case 'email':
        aValue = a?.email || '';
        bValue = b?.email || '';
        break;
      case 'assignments':
        aValue = getUserAssignmentSummary(a?.id)?.total || 0;
        bValue = getUserAssignmentSummary(b?.id)?.total || 0;
        break;
      case 'created_at':
        aValue = new Date(a?.created_at || 0);
        bValue = new Date(b?.created_at || 0);
        break;
      default:
        aValue = a?.[sortField] || '';
        bValue = b?.[sortField] || '';
    }
    
    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return (
    <div className="h-96 overflow-hidden flex flex-col">
      {/* Table Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSort('full_name')}
              className="text-sm font-medium text-gray-700 hover:text-gray-900 flex items-center gap-1"
            >
              User
              {sortField === 'full_name' && (
                <span className="text-xs">
                  {sortDirection === 'asc' ? '↑' : '↓'}
                </span>
              )}
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSort('assignments')}
              className="text-sm font-medium text-gray-700 hover:text-gray-900 flex items-center gap-1"
            >
              Assignments
              {sortField === 'assignments' && (
                <span className="text-xs">
                  {sortDirection === 'asc' ? '↑' : '↓'}
                </span>
              )}
            </button>
            <span className="text-sm font-medium text-gray-700">Actions</span>
          </div>
        </div>
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto">
        {sortedUsers?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-500">
            <UserIcon className="w-12 h-12 mb-3 text-gray-300" />
            <p>No users found matching your filters</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {sortedUsers?.map((user) => {
              const isSelected = selectedUsers?.some(u => u?.id === user?.id);
              const summary = getUserAssignmentSummary(user?.id);
              
              return (
                <div
                  key={user?.id}
                  className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                    isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleUserSelection(user)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {user?.full_name || 'Unknown User'}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <EnvelopeIcon className="w-3 h-3" />
                          {user?.email || 'No email'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        {getUserStatusBadge(user?.id)}
                        <div className="text-xs text-gray-500 mt-1">
                          {summary?.total > 0 ? (
                            <span>
                              {summary?.total} tenant{summary?.total !== 1 ? 's' : ''}
                              {summary?.roles?.admin > 0 && (
                                <span className="text-red-600 ml-1">(Admin)</span>
                              )}
                            </span>
                          ) : (
                            'No assignments'
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => onViewAssignments?.(user)}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                        title="View user assignments"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Assignment Preview */}
                  {summary?.total > 0 && (
                    <div className="mt-3 pl-13">
                      <div className="flex flex-wrap gap-2">
                        {summary?.tenants?.slice(0, 3)?.map((tenant, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                          >
                            {tenant}
                          </span>
                        ))}
                        {summary?.tenants?.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{summary?.tenants?.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selection Summary */}
      {selectedUsers?.length > 0 && (
        <div className="bg-blue-50 border-t border-blue-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-700">
              {selectedUsers?.length} user{selectedUsers?.length !== 1 ? 's' : ''} selected
            </span>
            <button
              onClick={() => onUserSelect?.([])}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalUserCatalog;