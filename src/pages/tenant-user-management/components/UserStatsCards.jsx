import React from 'react';
import { Users, UserCheck, UserX, Shield } from 'lucide-react';
import Icon from '../../../components/AppIcon';


export default function UserStatsCards({ stats }) {
  const cards = [
    {
      title: 'Total Users',
      value: stats?.total || 0,
      icon: Users,
      color: 'blue',
      description: 'All users in organization'
    },
    {
      title: 'Active Users',
      value: stats?.active || 0,
      icon: UserCheck,
      color: 'green',
      description: 'Currently active members'
    },
    {
      title: 'Inactive Users',
      value: stats?.inactive || 0,
      icon: UserX,
      color: 'red',
      description: 'Deactivated members'
    },
    {
      title: 'Administrators',
      value: (stats?.roles?.owner || 0) + (stats?.roles?.admin || 0),
      icon: Shield,
      color: 'purple',
      description: 'Owners and admins'
    }
  ];

  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      icon: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600',
      icon: 'text-green-600'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-600',
      icon: 'text-red-600'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      icon: 'text-purple-600'
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards?.map((card) => {
        const Icon = card?.icon;
        const colors = colorClasses?.[card?.color];
        
        return (
          <div key={card?.title} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`${colors?.bg} rounded-lg p-3`}>
                <Icon className={`h-6 w-6 ${colors?.icon}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{card?.title}</p>
                <p className={`text-2xl font-semibold ${colors?.text}`}>
                  {card?.value?.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500">{card?.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}