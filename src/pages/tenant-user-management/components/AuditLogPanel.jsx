import React from 'react';
import { Activity, UserPlus, UserX, Mail, Settings, Shield, Clock, Eye } from 'lucide-react';

export default function AuditLogPanel({ auditLogs, loading }) {
  const getActionIcon = (action) => {
    switch (action) {
      case 'created':
        return <UserPlus className="h-4 w-4 text-green-600" />;
      case 'invited_user':
        return <Mail className="h-4 w-4 text-blue-600" />;
      case 'added_member':
        return <UserPlus className="h-4 w-4 text-green-600" />;
      case 'removed_member':
        return <UserX className="h-4 w-4 text-red-600" />;
      case 'role_changed':
        return <Shield className="h-4 w-4 text-purple-600" />;
      case 'settings_updated':
        return <Settings className="h-4 w-4 text-gray-600" />;
      case 'viewed':
        return <Eye className="h-4 w-4 text-gray-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'created': case'added_member':
        return 'text-green-700 bg-green-50';
      case 'invited_user':
        return 'text-blue-700 bg-blue-50';
      case 'removed_member':
        return 'text-red-700 bg-red-50';
      case 'role_changed':
        return 'text-purple-700 bg-purple-50';
      default:
        return 'text-gray-700 bg-gray-50';
    }
  };

  const formatActionText = (log) => {
    const userName = log?.user_profiles?.full_name || 'System';
    
    switch (log?.action) {
      case 'created':
        return `${userName} created the company`;
      case 'invited_user':
        return `${userName} invited ${log?.new_values?.email || 'a user'}`;
      case 'added_member':
        return `${userName} added a new member`;
      case 'removed_member':
        return `${userName} removed a member`;
      case 'role_changed':
        return `${userName} changed user role`;
      case 'settings_updated':
        return `${userName} updated company settings`;
      case 'viewed':
        return `${userName} viewed ${log?.resource_type}`;
      default:
        return `${userName} performed ${log?.action}`;
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date?.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
        </div>
        <div className="p-6 space-y-4">
          {[...Array(5)]?.map((_, i) => (
            <div key={i} className="animate-pulse flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                <div className="h-2 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Latest actions and changes in your organization
        </p>
      </div>
      {/* Activity List */}
      <div className="divide-y divide-gray-200">
        {auditLogs?.length > 0 ? (
          auditLogs?.map((log) => (
            <div key={log?.id} className="p-6">
              <div className="flex items-start space-x-3">
                {/* Action Icon */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${getActionColor(log?.action)}`}>
                  {getActionIcon(log?.action)}
                </div>

                {/* Activity Content */}
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-gray-900">
                    {formatActionText(log)}
                  </div>
                  
                  {/* Additional Details */}
                  {log?.new_values && (
                    <div className="mt-1 text-xs text-gray-500">
                      {log?.action === 'role_changed' && log?.new_values?.role && (
                        <span>New role: {log?.new_values?.role}</span>
                      )}
                      {log?.action === 'invited_user' && log?.new_values?.email && (
                        <span>Email: {log?.new_values?.email}</span>
                      )}
                    </div>
                  )}
                  
                  {/* Timestamp */}
                  <div className="flex items-center mt-2 text-xs text-gray-500">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>{formatTimeAgo(log?.created_at)}</span>
                    {log?.ip_address && (
                      <>
                        <span className="mx-2">•</span>
                        <span>{log?.ip_address}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 text-center">
            <Activity className="mx-auto h-8 w-8 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No activity yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Recent actions will appear here
            </p>
          </div>
        )}
      </div>
      {/* View All Link */}
      {auditLogs?.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all activity →
          </button>
        </div>
      )}
    </div>
  );
}