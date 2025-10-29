import React, { useState, useMemo } from 'react';
import { EyeIcon, FunnelIcon, ArrowDownIcon, ArrowUpIcon, TrashIcon, CalendarIcon, UserIcon, BuildingOfficeIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

const AssignmentMatrix = ({ 
  assignments = [], 
  users = [], 
  tenants = [],
  onRevoke 
}) => {
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filterRole, setFilterRole] = useState('all');
  const [filterTenant, setFilterTenant] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Process assignments with user and tenant data
  const enrichedAssignments = useMemo(() => {
    return assignments?.map(assignment => {
      const user = users?.find(u => u?.id === assignment?.user_id);
      const tenant = tenants?.find(t => t?.id === assignment?.tenant_id);
      
      return {
        ...assignment,
        user_name: user?.full_name || 'Unknown User',
        user_email: user?.email || 'No email',
        tenant_name: tenant?.name || 'Unknown Tenant',
        tenant_plan: tenant?.plan_type || 'starter'
      };
    })?.filter(Boolean) || [];
  }, [assignments, users, tenants]);

  // Apply filters
  const filteredAssignments = useMemo(() => {
    return enrichedAssignments?.filter(assignment => {
      const roleMatch = filterRole === 'all' || assignment?.role === filterRole;
      const tenantMatch = filterTenant === 'all' || assignment?.tenant_id === filterTenant;
      
      return roleMatch && tenantMatch && assignment?.is_active;
    }) || [];
  }, [enrichedAssignments, filterRole, filterTenant]);

  // Apply sorting
  const sortedAssignments = useMemo(() => {
    return [...filteredAssignments]?.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortField) {
        case 'user_name':
          aValue = a?.user_name || '';
          bValue = b?.user_name || '';
          break;
        case 'tenant_name':
          aValue = a?.tenant_name || '';
          bValue = b?.tenant_name || '';
          break;
        case 'role':
          aValue = a?.role || '';
          bValue = b?.role || '';
          break;
        case 'created_at':
          aValue = new Date(a?.created_at || 0);
          bValue = new Date(b?.created_at || 0);
          break;
        case 'joined_at':
          aValue = new Date(a?.joined_at || 0);
          bValue = new Date(b?.joined_at || 0);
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
  }, [filteredAssignments, sortField, sortDirection]);

  // Paginate results
  const paginatedAssignments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedAssignments?.slice(startIndex, startIndex + itemsPerPage) || [];
  }, [sortedAssignments, currentPage, itemsPerPage]);

  const totalPages = Math.ceil((sortedAssignments?.length || 0) / itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleRevoke = async (userId, tenantId) => {
    const result = await onRevoke?.(userId, tenantId);
    if (result?.success) {
      // Assignment will be updated through parent component data refresh
    }
  };

  const getRoleBadge = (role) => {
    const badgeClasses = {
      owner: 'bg-red-100 text-red-700',
      admin: 'bg-orange-100 text-orange-700', 
      member: 'bg-blue-100 text-blue-700'
    };
    
    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${badgeClasses?.[role] || badgeClasses?.member}`}>
        {role === 'owner' && <ShieldCheckIcon className="w-3 h-3 mr-1" />}
        {role || 'member'}
      </span>
    );
  };

  const getPlanBadge = (plan) => {
    const badgeClasses = {
      enterprise: 'bg-purple-100 text-purple-700',
      professional: 'bg-blue-100 text-blue-700',
      starter: 'bg-green-100 text-green-700'
    };
    
    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs rounded ${badgeClasses?.[plan] || badgeClasses?.starter}`}>
        {plan || 'starter'}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })?.format(new Date(dateString));
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <div className="space-y-4 p-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-gray-400" />
            <select
              value={filterRole}
              onChange={(e) => {
                setFilterRole(e?.target?.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Roles</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>
          </div>
          
          <select
            value={filterTenant}
            onChange={(e) => {
              setFilterTenant(e?.target?.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Tenants</option>
            {tenants?.map((tenant) => (
              <option key={tenant?.id} value={tenant?.id}>
                {tenant?.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="text-sm text-gray-600">
          {sortedAssignments?.length || 0} assignment{(sortedAssignments?.length || 0) !== 1 ? 's' : ''} found
        </div>
      </div>
      {/* Assignment Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  onClick={() => handleSort('user_name')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    User
                    {sortField === 'user_name' && (
                      sortDirection === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('tenant_name')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    Tenant
                    {sortField === 'tenant_name' && (
                      sortDirection === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('role')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    Role
                    {sortField === 'role' && (
                      sortDirection === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('joined_at')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    Joined
                    {sortField === 'joined_at' && (
                      sortDirection === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />
                    )}
                  </div>
                </th>
                
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedAssignments?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <EyeIcon className="w-12 h-12 text-gray-300 mb-3" />
                      <p>No assignments found matching your filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAssignments?.map((assignment) => (
                  <tr key={`${assignment?.user_id}-${assignment?.tenant_id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <UserIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {assignment?.user_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {assignment?.user_email}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <BuildingOfficeIcon className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {assignment?.tenant_name}
                          </div>
                          <div className="mt-1">
                            {getPlanBadge(assignment?.tenant_plan)}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(assignment?.role)}
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4 text-gray-400" />
                        {formatDate(assignment?.joined_at)}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleRevoke(assignment?.user_id, assignment?.tenant_id)}
                        className="p-2 text-red-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Revoke access"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedAssignments?.length || 0)} of {sortedAssignments?.length || 0} assignments
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentMatrix;