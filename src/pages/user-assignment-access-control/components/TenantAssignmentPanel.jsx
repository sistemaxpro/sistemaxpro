import React, { useState } from 'react';
import { BuildingOfficeIcon, PlusIcon, MinusIcon, ShieldCheckIcon, UserIcon, ChevronDownIcon, ChevronRightIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const TenantAssignmentPanel = ({ 
  tenants = [], 
  assignments = [], 
  selectedUsers = [],
  onUserAssignment,
  onUserRevocation 
}) => {
  const [expandedTenant, setExpandedTenant] = useState(null);
  const [assignmentMode, setAssignmentMode] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [selectedRole, setSelectedRole] = useState('member');
  const [isAssigning, setIsAssigning] = useState(false);

  const getTenantAssignments = (tenantId) => {
    return assignments?.filter(a => a?.tenant_id === tenantId && a?.is_active) || [];
  };

  const getTenantStats = (tenantId) => {
    const tenantAssignments = getTenantAssignments(tenantId);
    return {
      total: tenantAssignments?.length || 0,
      admins: tenantAssignments?.filter(a => a?.role === 'admin')?.length || 0,
      owners: tenantAssignments?.filter(a => a?.role === 'owner')?.length || 0,
      members: tenantAssignments?.filter(a => a?.role === 'member')?.length || 0
    };
  };

  const handleAssignUsers = async () => {
    if (!selectedTenant || selectedUsers?.length === 0) return;

    setIsAssigning(true);
    try {
      const results = await Promise.all(
        selectedUsers?.map(user => 
          onUserAssignment?.(user?.id, selectedTenant?.id, selectedRole)
        )
      );

      const successCount = results?.filter(r => r?.success)?.length || 0;
      
      if (successCount === selectedUsers?.length) {
        setAssignmentMode(false);
        setSelectedTenant(null);
      }
    } catch (error) {
      console.error('Assignment error:', error);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRevokeUser = async (userId, tenantId) => {
    const result = await onUserRevocation?.(userId, tenantId);
    return result;
  };

  const isUserAssignedToTenant = (userId, tenantId) => {
    return assignments?.some(a => 
      a?.user_id === userId && 
      a?.tenant_id === tenantId && 
      a?.is_active
    );
  };

  const getAvailableUsersForTenant = (tenantId) => {
    return selectedUsers?.filter(user => 
      !isUserAssignedToTenant(user?.id, tenantId)
    ) || [];
  };

  const getPlanTypeColor = (planType) => {
    switch (planType) {
      case 'enterprise': return 'bg-purple-100 text-purple-700';
      case 'professional': return 'bg-blue-100 text-blue-700';
      case 'starter': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="h-96 overflow-hidden flex flex-col">
      {/* Assignment Mode Header */}
      {assignmentMode && selectedUsers?.length > 0 && (
        <div className="bg-blue-50 border-b border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-blue-900">
                Assign {selectedUsers?.length} user{selectedUsers?.length !== 1 ? 's' : ''} to tenant
              </h3>
              <p className="text-xs text-blue-700 mt-1">
                Select a tenant and role to complete the assignment
              </p>
            </div>
            
            <button
              onClick={() => {
                setAssignmentMode(false);
                setSelectedTenant(null);
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {selectedTenant && (
            <div className="flex items-center gap-3 mt-3">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e?.target?.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
              
              <button
                onClick={handleAssignUsers}
                disabled={isAssigning}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {isAssigning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="w-4 h-4 mr-2" />
                    Confirm Assignment
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
      {/* Enable Assignment Button */}
      {!assignmentMode && selectedUsers?.length > 0 && (
        <div className="bg-gray-50 border-b border-gray-200 p-4">
          <button
            onClick={() => setAssignmentMode(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Assign Selected Users ({selectedUsers?.length})
          </button>
        </div>
      )}
      {/* Tenant List */}
      <div className="flex-1 overflow-y-auto">
        {tenants?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-500">
            <BuildingOfficeIcon className="w-12 h-12 mb-3 text-gray-300" />
            <p>No active tenants available</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {tenants?.map((tenant) => {
              const stats = getTenantStats(tenant?.id);
              const isExpanded = expandedTenant === tenant?.id;
              const tenantAssignments = getTenantAssignments(tenant?.id);
              const availableUsers = getAvailableUsersForTenant(tenant?.id);
              const canAssign = assignmentMode && availableUsers?.length > 0;

              return (
                <div key={tenant?.id} className="bg-white">
                  <div 
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      selectedTenant?.id === tenant?.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                    onClick={() => {
                      setExpandedTenant(isExpanded ? null : tenant?.id);
                      if (assignmentMode) {
                        setSelectedTenant(tenant);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center text-gray-400">
                          {isExpanded ? (
                            <ChevronDownIcon className="w-5 h-5" />
                          ) : (
                            <ChevronRightIcon className="w-5 h-5" />
                          )}
                        </div>
                        
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <BuildingOfficeIcon className="w-6 h-6 text-green-600" />
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">
                            {tenant?.name || 'Unknown Tenant'}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${getPlanTypeColor(tenant?.plan_type)}`}>
                              {tenant?.plan_type || 'starter'}
                            </span>
                            {canAssign && (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded">
                                <PlusIcon className="w-3 h-3 mr-1" />
                                Can assign {availableUsers?.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {stats?.total} user{stats?.total !== 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-gray-500">
                          {stats?.admins > 0 && `${stats?.admins} admin${stats?.admins !== 1 ? 's' : ''}`}
                          {stats?.owners > 0 && ` ${stats?.owners} owner${stats?.owners !== 1 ? 's' : ''}`}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Expanded User List */}
                  {isExpanded && (
                    <div className="bg-gray-50 border-t border-gray-200">
                      {tenantAssignments?.length === 0 ? (
                        <div className="p-4 text-center text-gray-500 text-sm">
                          <UserIcon className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                          No users assigned to this tenant
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-200">
                          {tenantAssignments?.map((assignment) => (
                            <div
                              key={`${assignment?.user_id}-${assignment?.tenant_id}`}
                              className="px-6 py-3 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <UserIcon className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {assignment?.user_profiles?.full_name || 'Unknown User'}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {assignment?.user_profiles?.email || 'No email'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${
                                  assignment?.role === 'owner' ? 'bg-red-100 text-red-700' :
                                  assignment?.role === 'admin'? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                  {assignment?.role === 'owner' && <ShieldCheckIcon className="w-3 h-3 mr-1" />}
                                  {assignment?.role || 'member'}
                                </span>
                                
                                <button
                                  onClick={(e) => {
                                    e?.stopPropagation();
                                    handleRevokeUser(assignment?.user_id, assignment?.tenant_id);
                                  }}
                                  className="p-1 text-red-400 hover:text-red-600 rounded hover:bg-red-50"
                                  title="Revoke access"
                                >
                                  <MinusIcon className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantAssignmentPanel;