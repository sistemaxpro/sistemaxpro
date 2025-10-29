import React from 'react';
import { Activity, Clock, UserPlus, Building2, Shield } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ActivityItem = ({ activity }) => {
  const getActivityIcon = () => {
    switch (activity?.type) {
      case 'user_joined':
        return <UserPlus className="h-4 w-4 text-green-500" />;
      case 'tenant_assigned':
        return <Building2 className="h-4 w-4 text-blue-500" />;
      case 'role_updated':
        return <Shield className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getActivityText = () => {
    const userName = activity?.user?.full_name || 'Unknown User';
    const tenantName = activity?.tenant?.name || 'Unknown Tenant';
    
    if (activity?.joined_at && activity?.role) {
      return (
        <div>
          <p className="text-sm text-gray-900">
            <span className="font-medium">{userName}</span> joined as {activity?.role}
          </p>
          <p className="text-xs text-gray-500">
            {tenantName}
          </p>
        </div>
      );
    }
    
    return (
      <div>
        <p className="text-sm text-gray-900">
          <span className="font-medium">{userName}</span> activity
        </p>
        <p className="text-xs text-gray-500">
          {tenantName}
        </p>
      </div>
    );
  };

  const timeAgo = activity?.joined_at 
    ? formatDistanceToNow(new Date(activity.joined_at), { addSuffix: true })
    : 'Recently';

  return (
    <div className="flex items-start space-x-3 py-3">
      <div className="flex-shrink-0">
        {getActivityIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        {getActivityText()}
      </div>
      
      <div className="flex-shrink-0 text-xs text-gray-400">
        {timeAgo}
      </div>
    </div>
  );
};

export default function UserActivityFeed({ activity = [] }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-gray-400" />
            <h2 className="text-sm font-medium text-gray-900">
              Recent Activity
            </h2>
          </div>
          <span className="text-xs text-gray-500">
            Last 24 hours
          </span>
        </div>
      </div>
      <div className="p-4">
        {activity?.length > 0 ? (
          <div className="space-y-1">
            {activity?.map((item, index) => (
              <ActivityItem key={item?.id || index} activity={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No recent activity</p>
            <p className="text-xs text-gray-400">
              User activities will appear here
            </p>
          </div>
        )}
      </div>
      <div className="px-4 py-3 border-t border-gray-200">
        <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
          View All Activity →
        </button>
      </div>
    </div>
  );
}