import React, { useState } from 'react';
import { Check, X, Minus, Shield, Edit, Settings, Users, Building2, BarChart3, FileText, Lock, Search } from 'lucide-react';
import Icon from '../../../components/AppIcon';


const modulePermissions = {
  'Tenant Management': {
    icon: Building2,
    permissions: [
      { id: 'tenant_create', name: 'Create Tenants', description: 'Create new tenant organizations' },
      { id: 'tenant_edit', name: 'Edit Tenants', description: 'Modify tenant settings and configuration' },
      { id: 'tenant_delete', name: 'Delete Tenants', description: 'Remove tenants from the platform' },
      { id: 'tenant_view', name: 'View Tenants', description: 'Access tenant information and details' },
      { id: 'tenant_billing', name: 'Billing Management', description: 'Manage tenant subscriptions and billing' }
    ]
  },
  'User Administration': {
    icon: Users,
    permissions: [
      { id: 'user_invite', name: 'Invite Users', description: 'Send user invitations' },
      { id: 'user_edit', name: 'Edit Users', description: 'Modify user profiles and settings' },
      { id: 'user_delete', name: 'Delete Users', description: 'Remove users from the system' },
      { id: 'user_roles', name: 'Manage Roles', description: 'Assign and modify user roles' },
      { id: 'user_permissions', name: 'Manage Permissions', description: 'Grant specific permissions to users' }
    ]
  },
  'Financial Operations': {
    icon: BarChart3,
    permissions: [
      { id: 'financial_view', name: 'View Reports', description: 'Access financial reports and analytics' },
      { id: 'financial_export', name: 'Export Data', description: 'Export financial data and reports' },
      { id: 'payment_process', name: 'Process Payments', description: 'Handle payment transactions' },
      { id: 'invoice_manage', name: 'Invoice Management', description: 'Create and manage invoices' },
      { id: 'tax_compliance', name: 'Tax Compliance', description: 'Manage tax-related operations' }
    ]
  },
  'Compliance Monitoring': {
    icon: Shield,
    permissions: [
      { id: 'audit_view', name: 'View Audit Logs', description: 'Access system audit trails' },
      { id: 'compliance_report', name: 'Compliance Reports', description: 'Generate compliance reports' },
      { id: 'policy_manage', name: 'Manage Policies', description: 'Create and update compliance policies' },
      { id: 'violation_handle', name: 'Handle Violations', description: 'Investigate and resolve violations' },
      { id: 'security_monitor', name: 'Security Monitoring', description: 'Monitor security events' }
    ]
  },
  'System Configuration': {
    icon: Settings,
    permissions: [
      { id: 'system_config', name: 'System Settings', description: 'Configure system-wide settings' },
      { id: 'integration_manage', name: 'Manage Integrations', description: 'Set up third-party integrations' },
      { id: 'backup_restore', name: 'Backup & Restore', description: 'Perform system backup operations' },
      { id: 'maintenance_mode', name: 'Maintenance Mode', description: 'Enable system maintenance mode' },
      { id: 'api_keys', name: 'API Key Management', description: 'Manage API keys and tokens' }
    ]
  },
  'Analytics & Reporting': {
    icon: FileText,
    permissions: [
      { id: 'analytics_view', name: 'View Analytics', description: 'Access analytics dashboards' },
      { id: 'report_create', name: 'Create Reports', description: 'Generate custom reports' },
      { id: 'data_export', name: 'Export Data', description: 'Export data for external analysis' },
      { id: 'dashboard_config', name: 'Configure Dashboards', description: 'Customize dashboard layouts' },
      { id: 'metrics_track', name: 'Track Metrics', description: 'Set up custom metric tracking' }
    ]
  }
};

const roleMatrix = {
  admin: {
    'Tenant Management': { tenant_create: true, tenant_edit: true, tenant_delete: true, tenant_view: true, tenant_billing: true },
    'User Administration': { user_invite: true, user_edit: true, user_delete: true, user_roles: true, user_permissions: true },
    'Financial Operations': { financial_view: true, financial_export: true, payment_process: true, invoice_manage: true, tax_compliance: true },
    'Compliance Monitoring': { audit_view: true, compliance_report: true, policy_manage: true, violation_handle: true, security_monitor: true },
    'System Configuration': { system_config: true, integration_manage: true, backup_restore: true, maintenance_mode: true, api_keys: true },
    'Analytics & Reporting': { analytics_view: true, report_create: true, data_export: true, dashboard_config: true, metrics_track: true }
  },
  manager: {
    'Tenant Management': { tenant_create: false, tenant_edit: true, tenant_delete: false, tenant_view: true, tenant_billing: true },
    'User Administration': { user_invite: true, user_edit: true, user_delete: false, user_roles: true, user_permissions: false },
    'Financial Operations': { financial_view: true, financial_export: true, payment_process: false, invoice_manage: true, tax_compliance: false },
    'Compliance Monitoring': { audit_view: true, compliance_report: true, policy_manage: false, violation_handle: true, security_monitor: false },
    'System Configuration': { system_config: false, integration_manage: false, backup_restore: false, maintenance_mode: false, api_keys: false },
    'Analytics & Reporting': { analytics_view: true, report_create: true, data_export: false, dashboard_config: true, metrics_track: false }
  },
  member: {
    'Tenant Management': { tenant_create: false, tenant_edit: false, tenant_delete: false, tenant_view: true, tenant_billing: false },
    'User Administration': { user_invite: false, user_edit: false, user_delete: false, user_roles: false, user_permissions: false },
    'Financial Operations': { financial_view: true, financial_export: false, payment_process: false, invoice_manage: false, tax_compliance: false },
    'Compliance Monitoring': { audit_view: false, compliance_report: false, policy_manage: false, violation_handle: false, security_monitor: false },
    'System Configuration': { system_config: false, integration_manage: false, backup_restore: false, maintenance_mode: false, api_keys: false },
    'Analytics & Reporting': { analytics_view: true, report_create: false, data_export: false, dashboard_config: false, metrics_track: false }
  }
};

const PermissionToggle = ({ 
  enabled, 
  inherited = false, 
  restricted = false, 
  onChange,
  readOnly = false 
}) => {
  const getIcon = () => {
    if (restricted) return <Lock className="h-3 w-3" />;
    if (inherited) return <Minus className="h-3 w-3" />;
    return enabled ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />;
  };

  const getColors = () => {
    if (restricted) return 'bg-red-100 text-red-600 border-red-300';
    if (inherited) return 'bg-yellow-100 text-yellow-600 border-yellow-300';
    if (enabled) return 'bg-green-100 text-green-600 border-green-300';
    return 'bg-gray-100 text-gray-400 border-gray-300';
  };

  return (
    <button
      onClick={onChange}
      disabled={readOnly || restricted || inherited}
      className={`w-6 h-6 border-2 rounded-md flex items-center justify-center transition-colors ${getColors()} ${
        !readOnly && !restricted && !inherited ? 'hover:shadow-sm cursor-pointer' : 'cursor-not-allowed'
      }`}
      title={
        restricted ? 'Restricted by policy' : inherited ?'Inherited from parent role': enabled ?'Permission granted' : 'Permission denied'
      }
    >
      {getIcon()}
    </button>
  );
};

export default function PermissionMatrix({
  roles = [],
  modules = [],
  scope = 'platform',
  tenants = [],
  onPermissionUpdate
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [showInherited, setShowInherited] = useState(true);

  const roleTypes = ['admin', 'manager', 'member'];

  const filteredModules = Object.keys(modulePermissions)?.filter(module =>
    module.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    (selectedModule === '' || selectedModule === module)
  );

  const filteredPermissions = (moduleName) => {
    return modulePermissions?.[moduleName]?.permissions?.filter(permission =>
      permission?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
      permission?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    ) || [];
  };

  const handlePermissionToggle = (role, module, permissionId) => {
    const currentValue = roleMatrix?.[role]?.[module]?.[permissionId] || false;
    onPermissionUpdate?.(role, module, permissionId, !currentValue);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-medium text-gray-900">Permission Matrix</h2>
          <p className="text-sm text-gray-500">
            Configure feature permissions by role and module. Changes apply to {scope} level.
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <label className="flex items-center text-sm">
            <input
              type="checkbox"
              checked={showInherited}
              onChange={(e) => setShowInherited(e?.target?.checked)}
              className="mr-2 h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            Show inherited permissions
          </label>
        </div>
      </div>
      {/* Search and Filter Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
              placeholder="Search permissions or modules..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e?.target?.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">All Modules</option>
          {Object.keys(modulePermissions)?.map(module => (
            <option key={module} value={module}>{module}</option>
          ))}
        </select>
      </div>
      {/* Permission Matrix Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Module / Permission
              </th>
              {roleTypes?.map(role => (
                <th key={role} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center justify-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>{role}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredModules?.map((moduleName) => {
              const module = modulePermissions?.[moduleName];
              const Icon = module.icon;
              const permissions = filteredPermissions(moduleName);
              
              return (
                <React.Fragment key={moduleName}>
                  {/* Module Header */}
                  <tr className="bg-gray-25">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Icon className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {moduleName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {permissions?.length} permissions
                          </div>
                        </div>
                      </div>
                    </td>
                    {roleTypes?.map(role => (
                      <td key={role} className="px-6 py-4 text-center">
                        <div className="text-xs text-gray-500">
                          {Object.values(roleMatrix?.[role]?.[moduleName] || {})?.filter(Boolean)?.length} / {permissions?.length}
                        </div>
                      </td>
                    ))}
                  </tr>
                  {/* Permission Rows */}
                  {permissions?.map((permission) => (
                    <tr key={permission?.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="ml-8">
                          <div className="text-sm font-medium text-gray-900">
                            {permission?.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {permission?.description}
                          </div>
                        </div>
                      </td>
                      
                      {roleTypes?.map(role => {
                        const hasPermission = roleMatrix?.[role]?.[moduleName]?.[permission?.id] || false;
                        const isInherited = role === 'manager' && roleMatrix?.['admin']?.[moduleName]?.[permission?.id];
                        
                        return (
                          <td key={role} className="px-6 py-4 text-center">
                            <PermissionToggle
                              enabled={hasPermission}
                              inherited={isInherited && showInherited}
                              onChange={() => handlePermissionToggle(role, moduleName, permission?.id)}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Legend */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Legend</h4>
        <div className="flex flex-wrap gap-6 text-xs">
          <div className="flex items-center space-x-2">
            <PermissionToggle enabled={true} onChange={() => {}} readOnly />
            <span>Permission granted</span>
          </div>
          <div className="flex items-center space-x-2">
            <PermissionToggle enabled={false} onChange={() => {}} readOnly />
            <span>Permission denied</span>
          </div>
          <div className="flex items-center space-x-2">
            <PermissionToggle enabled={false} inherited={true} onChange={() => {}} readOnly />
            <span>Inherited permission</span>
          </div>
          <div className="flex items-center space-x-2">
            <PermissionToggle enabled={false} restricted={true} onChange={() => {}} readOnly />
            <span>Restricted by policy</span>
          </div>
        </div>
      </div>
    </div>
  );
}