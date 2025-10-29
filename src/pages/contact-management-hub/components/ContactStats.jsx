import React from 'react';
import { 
  UserGroupIcon, 
  CheckCircleIcon, 
  ChatBubbleLeftRightIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const ContactStats = ({ stats = {} }) => {
  const statCards = [
    {
      id: 'total',
      title: 'Total Contactos',
      value: stats?.totalContacts || 0,
      icon: UserGroupIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      changeType: 'increase',
      description: 'Todos los contactos en el sistema'
    },
    {
      id: 'active',
      title: 'Contactos Activos',
      value: stats?.activeContacts || 0,
      icon: CheckCircleIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+8%',
      changeType: 'increase',
      description: 'Contactos con estado activo'
    },
    {
      id: 'interactions',
      title: 'Interacciones Recientes',
      value: stats?.recentInteractions || 0,
      icon: ChatBubbleLeftRightIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+24%',
      changeType: 'increase',
      description: 'Últimos 7 días'
    },
    {
      id: 'followups',
      title: 'Seguimientos Pendientes',
      value: stats?.pendingFollowups || 0,
      icon: ClockIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      change: '-15%',
      changeType: 'decrease',
      description: 'Requieren atención inmediata'
    }
  ];

  const getChangeIcon = (changeType) => {
    if (changeType === 'increase') {
      return <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />;
    }
    return <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />;
  };

  const getChangeColor = (changeType) => {
    return changeType === 'increase' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards?.map((stat) => {
        const IconComponent = stat?.icon;
        
        return (
          <div
            key={stat?.id}
            className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg ${stat?.bgColor}`}>
                    <IconComponent className={`h-6 w-6 ${stat?.color}`} />
                  </div>
                </div>
                
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-600 truncate">
                    {stat?.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat?.value?.toLocaleString('es-ES')}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    {getChangeIcon(stat?.changeType)}
                    <span className={`text-sm font-medium ${getChangeColor(stat?.changeType)}`}>
                      {stat?.change}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-2 truncate">
                  {stat?.description}
                </p>
              </div>
            </div>

            {/* Progress Bar for Active Contacts */}
            {stat?.id === 'active' && stats?.totalContacts > 0 && (
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min((stats?.activeContacts / stats?.totalContacts) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((stats?.activeContacts / stats?.totalContacts) * 100)}% del total
                </p>
              </div>
            )}

            {/* Priority Indicator for Pending Followups */}
            {stat?.id === 'followups' && stat?.value > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Urgente</span>
                  <span className="text-red-600 font-medium">
                    {Math.ceil(stat?.value * 0.3)} pendientes
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                  <div className="bg-red-500 h-1 rounded-full w-1/3"></div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ContactStats;