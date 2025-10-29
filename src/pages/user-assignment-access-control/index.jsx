import React, { useState, useEffect } from 'react';
import { UserIcon, UserGroupIcon, BuildingOfficeIcon, UserPlusIcon, ArrowPathIcon, EyeIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import GlobalUserCatalog from './components/GlobalUserCatalog';
import TenantAssignmentPanel from './components/TenantAssignmentPanel';
import AssignmentMatrix from './components/AssignmentMatrix';
import BulkAssignmentTools from './components/BulkAssignmentTools';
import AccessControlFilters from './components/AccessControlFilters';

const UserAssignmentAccessControl = () => {
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, direct, inherited, temporary
  const [showBulkTools, setShowBulkTools] = useState(false);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load users with profiles
      const { data: usersData, error: usersError } = await supabase?.from('user_profiles')?.select('*')?.order('full_name');

      // Load tenants (companies)
      const { data: tenantsData, error: tenantsError } = await supabase?.from('companies')?.select('*')?.eq('is_active', true)?.order('name');

      // Load current assignments
      const { data: assignmentsData, error: assignmentsError } = await supabase?.from('tenant_users')?.select(`
          *,
          user_profiles!inner(id, full_name, email),
          companies!inner(id, name, plan_type)
        `)?.eq('is_active', true);

      if (usersError) throw usersError;
      if (tenantsError) throw tenantsError;
      if (assignmentsError) throw assignmentsError;

      setUsers(usersData || []);
      setTenants(tenantsData || []);
      setAssignments(assignmentsData || []);
    } catch (error) {
      setError('Failed to load user assignment data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserAssignment = async (userId, tenantId, role = 'member', permissions = {}) => {
    try {
      const { data, error } = await supabase?.from('tenant_users')?.upsert({
          user_id: userId,
          tenant_id: tenantId,
          role,
          permissions,
          is_active: true,
          joined_at: new Date()?.toISOString()
        });

      if (error) throw error;

      // Refresh assignments
      await loadData();
      
      return { success: true, data };
    } catch (error) {
      return { 
        success: false, 
        error: error?.message || 'Failed to assign user to tenant'
      };
    }
  };

  const handleBulkAssignment = async (userIds, tenantId, role = 'member') => {
    try {
      const assignments = userIds?.map(userId => ({
        user_id: userId,
        tenant_id: tenantId,
        role,
        permissions: {},
        is_active: true,
        joined_at: new Date()?.toISOString()
      }));

      const { data, error } = await supabase?.from('tenant_users')?.upsert(assignments);

      if (error) throw error;

      // Refresh data and clear selection
      await loadData();
      setSelectedUsers([]);
      setShowBulkTools(false);

      return { success: true, count: userIds?.length || 0 };
    } catch (error) {
      return { 
        success: false, 
        error: error?.message || 'Failed to complete bulk assignment'
      };
    }
  };

  const handleUserRevocation = async (userId, tenantId) => {
    try {
      const { error } = await supabase?.from('tenant_users')?.update({ is_active: false })?.eq('user_id', userId)?.eq('tenant_id', tenantId);

      if (error) throw error;

      await loadData();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error?.message || 'Failed to revoke user access'
      };
    }
  };

  // Filter users based on search and assignment status
  const filteredUsers = users?.filter(user => {
    const matchesSearch = user?.full_name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                         user?.email?.toLowerCase()?.includes(searchTerm?.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterType === 'all') return true;
    
    const userAssignments = assignments?.filter(a => a?.user_id === user?.id);
    
    switch (filterType) {
      case 'assigned':
        return userAssignments?.length > 0;
      case 'unassigned':
        return userAssignments?.length === 0;
      case 'admin':
        return userAssignments?.some(a => a?.role === 'admin');
      case 'member':
        return userAssignments?.some(a => a?.role === 'member');
      default:
        return true;
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <ArrowPathIcon className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-3 text-lg text-gray-600">Loading user management system...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <UserGroupIcon className="w-8 h-8 text-blue-600" />
                User Assignment & Access Control
              </h1>
              <p className="text-gray-600 mt-2">
                Manage global user catalog and tenant access assignments with role-based permissions
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {selectedUsers?.length > 0 && (
                <button
                  onClick={() => setShowBulkTools(!showBulkTools)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <UserPlusIcon className="w-5 h-5 mr-2" />
                  Bulk Actions ({selectedUsers?.length})
                </button>
              )}
              
              <button
                onClick={loadData}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <ArrowPathIcon className="w-5 h-5 mr-2" />
                Refresh
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <AccessControlFilters 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterType={filterType}
            setFilterType={setFilterType}
            userCount={filteredUsers?.length || 0}
            assignmentCount={assignments?.length || 0}
          />
        </div>

        {/* Bulk Assignment Tools */}
        {showBulkTools && selectedUsers?.length > 0 && (
          <BulkAssignmentTools
            selectedUsers={selectedUsers}
            tenants={tenants}
            onBulkAssignment={handleBulkAssignment}
            onClose={() => setShowBulkTools(false)}
          />
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Global User Catalog */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <UserIcon className="w-6 h-6 text-blue-600" />
                Global User Catalog
                <span className="text-sm font-normal text-gray-500">
                  ({filteredUsers?.length || 0} users)
                </span>
              </h2>
            </div>
            
            <GlobalUserCatalog
              users={filteredUsers || []}
              assignments={assignments || []}
              selectedUsers={selectedUsers}
              onUserSelect={setSelectedUsers}
              onViewAssignments={(user) => setSelectedTenant(user)}
            />
          </div>

          {/* Tenant Assignment Panel */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <BuildingOfficeIcon className="w-6 h-6 text-green-600" />
                Tenant Assignment Management
                <span className="text-sm font-normal text-gray-500">
                  ({tenants?.length || 0} tenants)
                </span>
              </h2>
            </div>
            
            <TenantAssignmentPanel
              tenants={tenants || []}
              assignments={assignments || []}
              selectedUsers={selectedUsers}
              onUserAssignment={handleUserAssignment}
              onUserRevocation={handleUserRevocation}
            />
          </div>
        </div>

        {/* Assignment Matrix */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <EyeIcon className="w-6 h-6 text-purple-600" />
              Assignment Matrix & Audit Trail
            </h2>
          </div>
          
          <AssignmentMatrix
            assignments={assignments || []}
            users={users || []}
            tenants={tenants || []}
            onRevoke={handleUserRevocation}
          />
        </div>
      </div>
    </div>
  );
};

export default UserAssignmentAccessControl;