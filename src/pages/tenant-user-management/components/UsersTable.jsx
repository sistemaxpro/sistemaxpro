import React, { useState } from 'react';
import { 
  MoreVertical, 
  Edit2, 
  UserX, 
  UserCheck, 
  Mail, 
  Calendar,
  Shield,
  User,
  Crown
} from 'lucide-react';

export default function UsersTable({ users, loading, onEditRole, onDeactivateUser, onActivateUser }) {
  const [actionMenuOpen, setActionMenuOpen] = React.useState(null);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'admin':
        return <Shield className="h-4 w-4 text-purple-600" />;
      case 'manager':
        return <Shield className="h-4 w-4 text-blue-600" />;
      default:
        return <User className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      owner: 'bg-yellow-100 text-yellow-800',
      admin: 'bg-purple-100 text-purple-800',
      manager: 'bg-blue-100 text-blue-800',
      user: 'bg-gray-100 text-gray-800',
      guest: 'bg-gray-100 text-gray-600'
    };
    
    return badges?.[role] || badges?.user;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString)?.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)]?.map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-center space-x-4 py-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              </div>
              <div className="w-20 h-6 bg-gray-200 rounded"></div>
              <div className="w-16 h-6 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!users?.length) {
    return (
      <div className="text-center py-12">
        <User className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
        <p className="mt-1 text-sm text-gray-500">
          No users match your current filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <div className="divide-y divide-gray-200">
        {users?.map((user) => (
          <div key={user?.user_id} className="py-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {user?.avatar_url ? (
                  <img
                    className="h-10 w-10 rounded-full"
                    src={user?.avatar_url}
                    alt={user?.full_name}
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-700">
                      {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.full_name}
                  </p>
                  {!user?.is_active && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Mail className="h-3 w-3" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>Joined {formatDate(user?.joined_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Role Badge */}
              <div className="flex items-center space-x-2">
                {getRoleIcon(user?.role)}
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge(user?.role)}`}>
                  {user?.role}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center">
                {user?.is_active ? (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-600 mr-1"></div>
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-600 mr-1"></div>
                    Inactive
                  </span>
                )}
              </div>

              {/* Actions Menu */}
              <div className="relative">
                <button
                  onClick={() => setActionMenuOpen(actionMenuOpen === user?.user_id ? null : user?.user_id)}
                  className="p-2 rounded-full hover:bg-gray-100 focus:ring-2 focus:ring-blue-500"
                >
                  <MoreVertical className="h-4 w-4 text-gray-500" />
                </button>

                {actionMenuOpen === user?.user_id && (
                  <>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            onEditRole(user);
                            setActionMenuOpen(null);
                          }}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                        >
                          <Edit2 className="h-4 w-4" />
                          <span>Edit Role</span>
                        </button>
                        
                        {user?.is_active ? (
                          <button
                            onClick={() => {
                              onDeactivateUser(user?.membership_id);
                              setActionMenuOpen(null);
                            }}
                            className="flex items-center space-x-2 px-4 py-2 text-sm text-red-700 hover:bg-red-50 w-full text-left"
                          >
                            <UserX className="h-4 w-4" />
                            <span>Deactivate</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              onActivateUser(user?.membership_id);
                              setActionMenuOpen(null);
                            }}
                            className="flex items-center space-x-2 px-4 py-2 text-sm text-green-700 hover:bg-green-50 w-full text-left"
                          >
                            <UserCheck className="h-4 w-4" />
                            <span>Activate</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setActionMenuOpen(null)}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}