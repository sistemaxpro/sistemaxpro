import {
  Clock,
  CreditCard,
  Shield,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';

const KPICard = ({ title, value, change, trend, icon: Icon, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  };

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="h-3 w-3" />;
    if (trend === 'down') return <TrendingDown className="h-3 w-3" />;
    return null;
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-500';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg border ${colorClasses?.[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>

        {change !== undefined && (
          <div className={`flex items-center space-x-1 text-sm ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>{change}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function UserKPICards({ stats, loading }) {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {[...Array(6)]?.map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm animate-pulse"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gray-200 rounded-lg"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-12"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      <KPICard
        title="Usuarios totales de la plataforma"
        value={stats?.totalUsers?.toLocaleString() || '0'}
        change="+12%"
        trend="up"
        icon={Users}
        color="blue"
      />
      <KPICard
        title="Sesiones activas"
        value={stats?.activeUsers?.toLocaleString() || '0'}
        change="+8%"
        trend="up"
        icon={UserCheck}
        color="green"
      />
      <KPICard
        title="Solicitudes pendientes"
        value={stats?.pendingUsers?.toLocaleString() || '0'}
        change="-5%"
        trend="down"
        icon={Clock}
        color="yellow"
      />
      <KPICard
        title="Distribución de roles"
        value={Object.keys(stats?.roleDistribution || {})?.length}
        change={undefined}
        trend={undefined}
        icon={Shield}
        color="purple"
      />
      <KPICard
        title="Violaciones de seguridad"
        value={stats?.securityViolations || '0'}
        change="Sin cambios"
        trend={undefined}
        icon={Shield}
        color="red"
      />
      <KPICard
        title="Utilización de licencias"
        value={`${stats?.licenseUtilization || 0}%`}
        change="+3%"
        trend="up"
        icon={CreditCard}
        color="indigo"
      />
    </div>
  );
}
