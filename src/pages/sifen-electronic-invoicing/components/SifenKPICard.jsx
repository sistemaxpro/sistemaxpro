import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import Icon from '../../../components/AppIcon';


const SifenKPICard = ({ 
  title, 
  value, 
  subValue, 
  trend, 
  icon: Icon, 
  color = 'blue',
  isLoading = false 
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700'
  };

  const iconColorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    yellow: 'text-yellow-600',
    red: 'text-red-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600'
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="h-8 w-8 bg-gray-200 rounded"></div>
          </div>
          <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-lg shadow-sm border p-6 ${colorClasses?.[color]}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        {Icon && <Icon className={`h-8 w-8 ${iconColorClasses?.[color]}`} />}
      </div>
      <div className="space-y-2">
        <div className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value?.toLocaleString() : value}
        </div>
        
        {subValue && (
          <div className="text-sm text-gray-600">
            {subValue}
          </div>
        )}
        
        {trend && (
          <div className="flex items-center space-x-1">
            {trend?.direction === 'up' ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : trend?.direction === 'down' ? (
              <TrendingDown className="h-4 w-4 text-red-600" />
            ) : (
              <Activity className="h-4 w-4 text-gray-600" />
            )}
            <span className={`text-xs font-medium ${
              trend?.direction === 'up' ? 'text-green-600' : 
              trend?.direction === 'down'? 'text-red-600' : 'text-gray-600'
            }`}>
              {trend?.value}
            </span>
            <span className="text-xs text-gray-500">{trend?.period}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SifenKPICard;