import React, { useState, useEffect } from 'react';
import { 
  X, 
  Users, 
  UserCheck, 
  UserX, 
  Shield, 
  Building2,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { 
  updateUserRole, 
  assignUserToTenant, 
  removeUserFromTenant,
  getAvailableTenants 
} from '../../../services/globalUserService';
import Icon from '../../../components/AppIcon';


export default function BulkUserActions({ 
  isOpen, 
  onClose, 
  selectedUsers = [], 
  onSuccess 
}) {
  const [activeAction, setActiveAction] = useState('');
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState([]);
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadTenants();
    }
  }, [isOpen]);

  const loadTenants = async () => {
    try {
      const data = await getAvailableTenants();
      setTenants(data || []);
    } catch (error) {
      console.error('Error loading tenants:', error);
    }
  };

  const bulkActions = [
    {
      id: 'update-role',
      title: 'Update Global Role',
      description: 'Change the global role for selected users',
      icon: Shield,
      color: 'purple'
    },
    {
      id: 'assign-tenant',
      title: 'Assign to Tenant',
      description: 'Add users to a specific tenant',
      icon: Building2,
      color: 'blue'
    },
    {
      id: 'remove-tenant',
      title: 'Remove from Tenant',
      description: 'Remove users from a specific tenant',
      icon: UserX,
      color: 'red'
    },
    {
      id: 'activate-users',
      title: 'Activate Users',
      description: 'Activate selected user accounts',
      icon: UserCheck,
      color: 'green'
    },
    {
      id: 'deactivate-users',
      title: 'Deactivate Users',
      description: 'Deactivate selected user accounts',
      icon: UserX,
      color: 'red'
    }
  ];

  const handleActionSelect = (actionId) => {
    setActiveAction(actionId);
    setFormData({});
    setConfirmation('');
  };

  const handleExecuteAction = async () => {
    if (!activeAction || !selectedUsers?.length) return;

    // Require confirmation for destructive actions
    const destructiveActions = ['remove-tenant', 'deactivate-users'];
    if (destructiveActions?.includes(activeAction)) {
      if (confirmation !== 'CONFIRM') {
        alert('Please type "CONFIRM" to proceed with this action');
        return;
      }
    }

    setLoading(true);

    try {
      const promises = selectedUsers?.map(async (userId) => {
        switch (activeAction) {
          case 'update-role':
            return updateUserRole(userId, { role: formData?.role });
            
          case 'assign-tenant':
            return assignUserToTenant(
              userId, 
              formData?.tenantId, 
              formData?.role || 'member',
              formData?.permissions || {}
            );
            
          case 'remove-tenant':
            return removeUserFromTenant(userId, formData?.tenantId);
            
          case 'activate-users':
            return updateUserRole(userId, { 
              tenant_assignments: [{ is_active: true }] 
            });
            
          case 'deactivate-users':
            return updateUserRole(userId, { 
              tenant_assignments: [{ is_active: false }] 
            });
            
          default:
            return Promise.resolve();
        }
      });

      await Promise.all(promises);
      
      onSuccess?.();
      onClose?.();
    } catch (error) {
      console.error('Error executing bulk action:', error);
      alert('Error executing action. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderActionForm = () => {
    switch (activeAction) {
      case 'update-role':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Global Role
              </label>
              <select
                value={formData?.role || ''}
                onChange={(e) => setFormData({ ...formData, role: e?.target?.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select role</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="member">Member</option>
              </select>
            </div>
          </div>
        );

      case 'assign-tenant':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Tenant
              </label>
              <select
                value={formData?.tenantId || ''}
                onChange={(e) => setFormData({ ...formData, tenantId: e?.target?.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select tenant</option>
                {tenants?.map(tenant => (
                  <option key={tenant?.id} value={tenant?.id}>
                    {tenant?.name} ({tenant?.ruc})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenant Role
              </label>
              <select
                value={formData?.role || 'member'}
                onChange={(e) => setFormData({ ...formData, role: e?.target?.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="member">Member</option>
              </select>
            </div>
          </div>
        );

      case 'remove-tenant':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Tenant to Remove From
              </label>
              <select
                value={formData?.tenantId || ''}
                onChange={(e) => setFormData({ ...formData, tenantId: e?.target?.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select tenant</option>
                {tenants?.map(tenant => (
                  <option key={tenant?.id} value={tenant?.id}>
                    {tenant?.name} ({tenant?.ruc})
                  </option>
                ))}
              </select>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
                <h3 className="text-sm font-medium text-red-800">
                  Confirm Action
                </h3>
              </div>
              <p className="mt-2 text-sm text-red-700">
                This will remove {selectedUsers?.length} users from the selected tenant. 
                Type "CONFIRM" below to proceed.
              </p>
              <input
                type="text"
                value={confirmation}
                onChange={(e) => setConfirmation(e?.target?.value)}
                placeholder="Type CONFIRM"
                className="mt-2 w-full border border-red-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
        );

      case 'deactivate-users':
        return (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
                <h3 className="text-sm font-medium text-red-800">
                  Confirm Deactivation
                </h3>
              </div>
              <p className="mt-2 text-sm text-red-700">
                This will deactivate {selectedUsers?.length} user accounts. 
                They will lose access to all tenants. Type "CONFIRM" below to proceed.
              </p>
              <input
                type="text"
                value={confirmation}
                onChange={(e) => setConfirmation(e?.target?.value)}
                placeholder="Type CONFIRM"
                className="mt-2 w-full border border-red-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
        );

      case 'activate-users':
        return (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
              <h3 className="text-sm font-medium text-green-800">
                Activate Users
              </h3>
            </div>
            <p className="mt-2 text-sm text-green-700">
              This will activate {selectedUsers?.length} user accounts, 
              restoring their access to assigned tenants.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
        </div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Bulk User Actions
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mb-4 p-3 bg-blue-50 rounded-md">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-blue-400 mr-2" />
                <span className="text-sm text-blue-700">
                  {selectedUsers?.length || 0} users selected
                </span>
              </div>
            </div>

            {!activeAction ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-4">
                  Choose an action to perform on the selected users:
                </p>
                
                {bulkActions?.map((action) => {
                  const Icon = action?.icon;
                  return (
                    <button
                      key={action?.id}
                      onClick={() => handleActionSelect(action?.id)}
                      className="w-full text-left p-3 border border-gray-200 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <div className="flex items-center">
                        <div className={`p-2 rounded-md mr-3 bg-${action?.color}-100`}>
                          <Icon className={`h-5 w-5 text-${action?.color}-600`} />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">
                            {action?.title}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {action?.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <button
                  onClick={() => setActiveAction('')}
                  className="text-sm text-blue-600 hover:text-blue-800 mb-4"
                >
                  ← Back to actions
                </button>
                
                <h4 className="text-md font-medium text-gray-900 mb-4">
                  {bulkActions?.find(a => a?.id === activeAction)?.title}
                </h4>
                
                {renderActionForm()}
              </div>
            )}
          </div>

          {activeAction && (
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                onClick={handleExecuteAction}
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Execute Action'}
              </button>
              <button
                onClick={() => setActiveAction('')}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}