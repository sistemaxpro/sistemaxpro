import React, { useState } from 'react';
import { UserGroupIcon, BuildingOfficeIcon, CheckCircleIcon, XMarkIcon, ExclamationTriangleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const BulkAssignmentTools = ({ 
  selectedUsers = [], 
  tenants = [],
  onBulkAssignment,
  onClose 
}) => {
  const [selectedTenant, setSelectedTenant] = useState('');
  const [selectedRole, setSelectedRole] = useState('member');
  const [isProcessing, setIsProcessing] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [previewMode, setPreviewMode] = useState(false);

  const validateAssignment = () => {
    const errors = [];
    
    if (!selectedTenant) {
      errors?.push('Please select a target tenant');
    }
    
    if (selectedUsers?.length === 0) {
      errors?.push('No users selected for assignment');
    }
    
    if (selectedUsers?.length > 50) {
      errors?.push('Bulk assignments are limited to 50 users at a time');
    }
    
    setValidationErrors(errors);
    return errors?.length === 0;
  };

  const handlePreview = () => {
    if (validateAssignment()) {
      setPreviewMode(true);
    }
  };

  const handleConfirmAssignment = async () => {
    if (!validateAssignment()) return;

    setIsProcessing(true);
    try {
      const userIds = selectedUsers?.map(user => user?.id);
      const result = await onBulkAssignment?.(userIds, selectedTenant, selectedRole);
      
      if (result?.success) {
        onClose?.();
      }
    } catch (error) {
      console.error('Bulk assignment failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getSelectedTenantDetails = () => {
    return tenants?.find(tenant => tenant?.id === selectedTenant);
  };

  const getRoleDescription = (role) => {
    const descriptions = {
      member: 'Standard access with basic permissions',
      admin: 'Administrative access with elevated permissions',
      owner: 'Full ownership with all permissions and management capabilities'
    };
    return descriptions?.[role] || descriptions?.member;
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
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <UserGroupIcon className="w-6 h-6 text-blue-600" />
            Bulk User Assignment
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Assign {selectedUsers?.length} selected user{selectedUsers?.length !== 1 ? 's' : ''} to a tenant with specified role
          </p>
        </div>
        
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      {/* Validation Errors */}
      {validationErrors?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-red-800">Please fix the following issues:</h4>
              <ul className="text-sm text-red-700 mt-2 space-y-1">
                {validationErrors?.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
      {!previewMode ? (
        /* Configuration Step */
        (<div className="space-y-6">
          {/* Selected Users Preview */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Selected Users ({selectedUsers?.length})</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex flex-wrap gap-2">
                {selectedUsers?.slice(0, 8)?.map((user) => (
                  <div
                    key={user?.id}
                    className="inline-flex items-center px-3 py-1 bg-white border border-gray-200 rounded-full text-sm"
                  >
                    <div className="w-4 h-4 bg-blue-100 rounded-full mr-2"></div>
                    {user?.full_name || user?.email || 'Unknown User'}
                  </div>
                ))}
                {selectedUsers?.length > 8 && (
                  <div className="inline-flex items-center px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm">
                    +{selectedUsers?.length - 8} more
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Tenant Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Target Tenant
            </label>
            <select
              value={selectedTenant}
              onChange={(e) => setSelectedTenant(e?.target?.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a tenant...</option>
              {tenants?.map((tenant) => (
                <option key={tenant?.id} value={tenant?.id}>
                  {tenant?.name} ({tenant?.plan_type || 'starter'})
                </option>
              ))}
            </select>
          </div>
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Assignment Role
            </label>
            <div className="space-y-3">
              {['member', 'admin', 'owner']?.map((role) => (
                <label
                  key={role}
                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedRole === role 
                      ? 'border-blue-500 bg-blue-50' :'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={selectedRole === role}
                    onChange={(e) => setSelectedRole(e?.target?.value)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900 capitalize">
                      {role}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {getRoleDescription(role)}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePreview}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              Review Assignment
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>)
      ) : (
        /* Preview Step */
        (<div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Assignment Preview</h4>
            <p className="text-sm text-blue-700">
              Please review the assignment details before confirming. This action will grant access to {selectedUsers?.length} user{selectedUsers?.length !== 1 ? 's' : ''}.
            </p>
          </div>
          {/* Assignment Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Target Tenant</h5>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <BuildingOfficeIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {getSelectedTenantDetails()?.name || 'Unknown Tenant'}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${getPlanTypeColor(getSelectedTenantDetails()?.plan_type)}`}>
                        {getSelectedTenantDetails()?.plan_type || 'starter'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-3">Role Assignment</h5>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    selectedRole === 'owner' ? 'bg-red-100' :
                    selectedRole === 'admin'? 'bg-orange-100' : 'bg-blue-100'
                  }`}>
                    <UserGroupIcon className={`w-6 h-6 ${
                      selectedRole === 'owner' ? 'text-red-600' :
                      selectedRole === 'admin'? 'text-orange-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 capitalize">
                      {selectedRole}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {getRoleDescription(selectedRole)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h5 className="text-sm font-medium text-gray-900 mb-3">
                Users to be assigned ({selectedUsers?.length})
              </h5>
              <div className="max-h-32 overflow-y-auto bg-white rounded border border-gray-200 p-3">
                <div className="space-y-2">
                  {selectedUsers?.map((user) => (
                    <div key={user?.id} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="font-medium">{user?.full_name || 'Unknown'}</span>
                      <span className="text-gray-500">({user?.email || 'No email'})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Confirmation Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => setPreviewMode(false)}
              disabled={isProcessing}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
            >
              Back to Edit
            </button>
            <button
              onClick={handleConfirmAssignment}
              disabled={isProcessing}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  Confirm Assignment
                </>
              )}
            </button>
          </div>
        </div>)
      )}
    </div>
  );
};

export default BulkAssignmentTools;