import React from 'react';
import {
  BuildingOffice2Icon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const TenantKPICards = ({ stats }) => {
  const kpiCards = [
    {
      title: 'Tenants activos',
      value: stats?.totalTenants || 0,
      icon: BuildingOffice2Icon,
      color: 'blue',
      trend: '+12%',
      trendUp: true,
      description: 'Organizaciones habilitadas en la plataforma'
    },
    {
      title: 'Suscripciones activas',
      value: stats?.activeTenants || 0,
      icon: ChartBarIcon,
      color: 'green',
      trend: '+8%',
      trendUp: true,
      description: 'Clientes con facturación vigente'
    },
    {
      title: 'Usuarios totales',
      value: stats?.totalUsers || 0,
      icon: UsersIcon,
      color: 'purple',
      trend: '+15%',
      trendUp: true,
      description: 'Usuarios habilitados en todos los tenants'
    },
    {
      title: 'Ingresos mensuales',
      value: `USD ${(stats?.totalRevenue || 0)?.toLocaleString('es-ES')}`,
      icon: CurrencyDollarIcon,
      color: 'yellow',
      trend: '+22%',
      trendUp: true,
      description: 'Ingresos recurrentes estimados'
    },
    {
      title: 'Tenants en prueba',
      value: stats?.trialTenants || 0,
      icon: ClockIcon,
      color: 'orange',
      trend: '-3%',
      trendUp: false,
      description: 'Organizaciones en periodo de evaluación'
    },
    {
      title: 'Requieren atención',
      value: stats?.suspendedTenants || 0,
      icon: ExclamationTriangleIcon,
      color: 'red',
      trend: stats?.suspendedTenants > 0 ? '+2%' : '0%',
      trendUp: false,
      description: 'Tenants con alertas o suspendidos'
    }
  ];

  const getColorClasses = (color) => {
    const colorMap = {
      blue: 'bg-blue-100 text-blue-600 border-blue-200',
      green: 'bg-green-100 text-green-600 border-green-200',
      purple: 'bg-purple-100 text-purple-600 border-purple-200',
      yellow: 'bg-yellow-100 text-yellow-600 border-yellow-200',
      orange: 'bg-orange-100 text-orange-600 border-orange-200',
      red: 'bg-red-100 text-red-600 border-red-200'
    };
    return colorMap?.[color] || colorMap?.blue;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {kpiCards?.map((card, index) => {
        const IconComponent = card?.icon;
        const colorClasses = getColorClasses(card?.color);
        
        return (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            {/* Icon and Title */}
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${colorClasses}`}>
                <IconComponent className="h-6 w-6" />
              </div>
              <div className="flex items-center space-x-1">
                {card?.trendUp ? (
                  <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
                ) : (
                  <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${
                  card?.trendUp ? 'text-green-600' : 'text-red-600'
                }`}>
                  {card?.trend}
                </span>
              </div>
            </div>

            {/* Value */}
            <div className="mb-2">
              <h3 className="text-2xl font-bold text-gray-900">
                {card?.value}
              </h3>
              <p className="text-sm font-medium text-gray-700">
                {card?.title}
              </p>
            </div>

            {/* Description */}
            <p className="text-xs text-gray-500">
              {card?.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default TenantKPICards;
