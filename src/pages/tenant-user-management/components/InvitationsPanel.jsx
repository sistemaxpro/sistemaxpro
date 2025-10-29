import React from 'react';
import { 
  Mail, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Send,
  X,
  Calendar,
  User
} from 'lucide-react';

export default function InvitationsPanel({ invitations, loading, onResendInvitation, onCancelInvitation }) {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'accepted':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'declined':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'expired':
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
      default:
        return <Mail className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800'
    };
    
    return badges?.[status] || badges?.pending;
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

  const isExpired = (expiresAt) => {
    return new Date(expiresAt) < new Date();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)]?.map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-center space-x-4 py-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
              <div className="w-20 h-6 bg-gray-200 rounded"></div>
              <div className="w-16 h-6 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!invitations?.length) {
    return (
      <div className="text-center py-12">
        <Mail className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No invitations</h3>
        <p className="mt-1 text-sm text-gray-500">
          No invitations have been sent yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {invitations?.map((invitation) => (
        <div 
          key={invitation?.id} 
          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div className="flex items-center space-x-4">
            {/* Status Icon */}
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                {getStatusIcon(invitation?.status)}
              </div>
            </div>

            {/* Invitation Info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium text-gray-900">
                  {invitation?.email}
                </p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge(invitation?.role)}`}>
                  {invitation?.role}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <User className="h-3 w-3" />
                  <span>
                    Invited by {invitation?.invited_by_profile?.full_name || 'System'}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(invitation?.created_at)}</span>
                </div>
                {invitation?.expires_at && (
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span className={isExpired(invitation?.expires_at) ? 'text-red-600' : ''}>
                      Expires {formatDate(invitation?.expires_at)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Status Badge */}
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(invitation?.status)}`}>
              <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                invitation?.status === 'pending' ? 'bg-yellow-600' :
                invitation?.status === 'accepted' ? 'bg-green-600' :
                invitation?.status === 'declined'? 'bg-red-600' : 'bg-gray-600'
              }`}></div>
              {invitation?.status}
            </span>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {invitation?.status === 'pending' && !isExpired(invitation?.expires_at) && (
                <>
                  <button
                    onClick={() => onResendInvitation?.(invitation?.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg focus:ring-2 focus:ring-blue-500"
                    title="Resend invitation"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onCancelInvitation?.(invitation?.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg focus:ring-2 focus:ring-red-500"
                    title="Cancel invitation"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              )}
              
              {(invitation?.status === 'pending' && isExpired(invitation?.expires_at)) && (
                <button
                  onClick={() => onResendInvitation?.(invitation?.id)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                >
                  Resend
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}