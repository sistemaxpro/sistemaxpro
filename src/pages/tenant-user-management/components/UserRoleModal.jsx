import React, { useState, useEffect } from 'react';
import { X, Shield, AlertCircle, User } from 'lucide-react';

export default function UserRoleModal({ isOpen, onClose, user, onUpdateRole }) {
  const [selectedRole, setSelectedRole] = useState(user?.role || 'user');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const roles = [
    {
      value: 'guest',
      label: 'Guest',
      description: 'View only access to company information',
      color: 'text-gray-600 bg-gray-100'
    },
    {
      value: 'user',
      label: 'User',
      description: 'Standard access to company features and tools',
      color: 'text-blue-600 bg-blue-100'
    },
    {
      value: 'manager',
      label: 'Manager',
      description: 'User management and team oversight capabilities',
      color: 'text-green-600 bg-green-100'
    },
    {
      value: 'admin',
      label: 'Admin',
      description: 'Full access including settings and billing management',
      color: 'text-purple-600 bg-purple-100'
    }
    // Note: Owner role typically cannot be changed via UI
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (selectedRole === user?.role) {
      onClose();
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onUpdateRole(user?.membership_id, selectedRole);
    } catch (err) {
      setError(err?.message || 'Failed to update user role');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedRole(user?.role || 'user');
      setError('');
      onClose();
    }
  };

  React.useEffect(() => {
    if (user?.role) {
      setSelectedRole(user?.role);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 rounded-lg p-2">
              <Shield className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                Update User Role
              </h3>
              <p className="text-sm text-gray-500">
                Change role for {user?.full_name}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* User Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              {user?.avatar_url ? (
                <img
                  className="h-10 w-10 rounded-full"
                  src={user?.avatar_url}
                  alt={user?.full_name}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-600" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <p className="text-xs text-gray-400">
                  Current role: <span className="font-medium">{user?.role}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select New Role
            </label>
            <div className="space-y-3">
              {roles?.map((role) => (
                <label
                  key={role?.value}
                  className={`relative flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                    selectedRole === role?.value 
                      ? 'border-blue-500 bg-blue-50' :'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role?.value}
                    checked={selectedRole === role?.value}
                    onChange={(e) => setSelectedRole(e?.target?.value)}
                    disabled={isSubmitting}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <div className="ml-3 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${role?.color}`}>
                        {role?.label}
                      </span>
                      {selectedRole === role?.value && (
                        <span className="text-xs font-medium text-blue-600">Selected</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{role?.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Warning for role changes */}
          {selectedRole !== user?.role && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-700 font-medium">Role Change Warning</p>
                  <p className="text-sm text-yellow-600 mt-1">
                    Changing this user's role will immediately affect their access permissions.
                    They may need to refresh their session to see the changes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || selectedRole === user?.role}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Updating...</span>
                </div>
              ) : (
                'Update Role'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}