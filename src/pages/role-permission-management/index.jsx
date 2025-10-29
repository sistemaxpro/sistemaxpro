import React, { useState, useEffect } from 'react';
import { Shield, Users, Settings, Eye, Plus, Copy, Clock } from 'lucide-react';
import RoleHierarchyTree from './components/RoleHierarchyTree';
import PermissionMatrix from './components/PermissionMatrix';
import RoleTemplateLibrary from './components/RoleTemplateLibrary';
import PermissionInheritance from './components/PermissionInheritance';
import AuditTrail from '../saa-s-platform-configuration/components/AuditTrail';
import BulkPermissionManager from './components/BulkPermissionManager';
import { 
  getGlobalUsers, 
  getUserStats,
  getAvailableTenants
} from '../../services/globalUserService';
import Icon from '../../components/AppIcon';


export default function RolePermissionManagement() {
  const [activeView, setActiveView] = useState('roles');
  const [selectedRole, setSelectedRole] = useState(null);
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permissionScope, setPermissionScope] = useState('platform'); // platform, tenant, module
  
  const [roleCategories] = useState([
    'Platform Administration',
    'Tenant Management', 
    'User Administration',
    'Financial Operations',
    'Compliance Monitoring'
  ]);

  const [moduleCategories] = useState([
    'Tenant Management',
    'User Administration', 
    'Financial Operations',
    'Compliance Monitoring',
    'System Configuration',
    'Analytics & Reporting'
  ]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [usersData, statsData, tenantsData] = await Promise.all([
        getGlobalUsers(),
        getUserStats(),
        getAvailableTenants()
      ]);

      setUsers(usersData || []);
      setStats(statsData);
      setTenants(tenantsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewTabs = [
    {
      id: 'roles',
      label: 'Role Hierarchy',
      icon: Shield,
      description: 'Manage role structure and relationships'
    },
    {
      id: 'permissions',
      label: 'Permission Matrix',
      icon: Settings,
      description: 'Configure feature permissions by role'
    },
    {
      id: 'templates',
      label: 'Role Templates',
      icon: Copy,
      description: 'Pre-configured role sets for common scenarios'
    },
    {
      id: 'inheritance',
      label: 'Inheritance Rules',
      icon: Eye,
      description: 'View permission inheritance and conflicts'
    },
    {
      id: 'bulk',
      label: 'Bulk Management',
      icon: Users,
      description: 'Efficient role updates across multiple users'
    },
    {
      id: 'audit',
      label: 'Audit Trail',
      icon: Clock,
      description: 'Track all role and permission changes'
    }
  ];

  const scopeOptions = [
    { value: 'platform', label: 'Platform Level', icon: Shield },
    { value: 'tenant', label: 'Tenant Level', icon: Settings },
    { value: 'module', label: 'Module Level', icon: Users }
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  const handlePermissionUpdate = (roleId, moduleId, permission, enabled) => {
    console.log('Permission update:', { roleId, moduleId, permission, enabled });
    // Handle permission update logic
  };

  const handleScopeChange = (scope) => {
    setPermissionScope(scope);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Loading role & permission management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Role & Permission Management
                </h1>
                <p className="text-sm text-gray-500">
                  Granular control over system-wide roles and permissions
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Permission Scope Selector */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {scopeOptions?.map((scope) => {
                  const Icon = scope?.icon;
                  return (
                    <button
                      key={scope?.value}
                      onClick={() => handleScopeChange(scope?.value)}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        permissionScope === scope?.value
                          ? 'bg-white text-purple-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="h-4 w-4 mr-2 inline" />
                      {scope?.label}
                    </button>
                  );
                })}
              </div>

              <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
                <Plus className="h-4 w-4 mr-2" />
                New Role
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              {viewTabs?.map((tab) => {
                const Icon = tab?.icon;
                return (
                  <button
                    key={tab?.id}
                    onClick={() => setActiveView(tab?.id)}
                    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                      activeView === tab?.id
                        ? 'border-purple-500 text-purple-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                      activeView === tab?.id ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500'
                    }`} />
                    {tab?.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Active View Description */}
        <div className="mb-6">
          <p className="text-sm text-gray-600">
            {viewTabs?.find(tab => tab?.id === activeView)?.description}
          </p>
        </div>

        {/* View Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {activeView === 'roles' && (
            <RoleHierarchyTree
              roles={users}
              categories={roleCategories}
              selectedRole={selectedRole}
              onRoleSelect={handleRoleSelect}
              onRoleUpdate={loadData}
            />
          )}

          {activeView === 'permissions' && (
            <PermissionMatrix
              roles={users}
              modules={moduleCategories}
              scope={permissionScope}
              tenants={tenants}
              onPermissionUpdate={handlePermissionUpdate}
            />
          )}

          {activeView === 'templates' && (
            <RoleTemplateLibrary
              onApplyTemplate={(template) => console.log('Apply template:', template)}
            />
          )}

          {activeView === 'inheritance' && (
            <PermissionInheritance
              roles={users}
              selectedRole={selectedRole}
            />
          )}

          {activeView === 'bulk' && (
            <BulkPermissionManager
              users={users}
              onBulkUpdate={loadData}
            />
          )}

          {activeView === 'audit' && (
            <AuditTrail />
          )}
        </div>
      </div>
    </div>
  );
}