import React from 'react';
import Icon from '../../../components/AppIcon';

const RevenueKPICards = () => {
  const kpiData = [
    {
      id: 'mrr',
      title: 'Monthly Recurring Revenue',
      value: '₲ 2,847,350,000',
      change: '+12.5%',
      trend: 'up',
      sparklineData: [85, 92, 88, 95, 102, 108, 112],
      icon: 'TrendingUp',
      color: 'text-success'
    },
    {
      id: 'arr',
      title: 'Annual Run Rate',
      value: '₲ 34,168,200,000',
      change: '+18.3%',
      trend: 'up',
      sparklineData: [78, 82, 85, 89, 94, 98, 103],
      icon: 'BarChart3',
      color: 'text-primary'
    },
    {
      id: 'payment_success',
      title: 'Payment Success Rate',
      value: '97.8%',
      change: '+2.1%',
      trend: 'up',
      sparklineData: [94, 95, 96, 95, 97, 98, 98],
      icon: 'CheckCircle',
      color: 'text-success'
    },
    {
      id: 'outstanding',
      title: 'Outstanding Invoices',
      value: '₲ 156,890,000',
      change: '-8.4%',
      trend: 'down',
      sparklineData: [180, 175, 170, 165, 160, 158, 157],
      icon: 'AlertCircle',
      color: 'text-warning'
    },
    {
      id: 'sifen_compliance',
      title: 'SIFEN Compliance',
      value: '99.2%',
      change: '+0.8%',
      trend: 'up',
      sparklineData: [97, 98, 98, 99, 99, 99, 99],
      icon: 'Shield',
      color: 'text-success'
    },
    {
      id: 'collection_period',
      title: 'Avg Collection Period',
      value: '18.5 días',
      change: '-2.3 días',
      trend: 'down',
      sparklineData: [22, 21, 20, 19, 19, 18, 18],
      icon: 'Clock',
      color: 'text-primary'
    }
  ];

  const renderSparkline = (data) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;
    
    const points = data?.map((value, index) => {
      const x = (index / (data?.length - 1)) * 60;
      const y = 20 - ((value - min) / range) * 16;
      return `${x},${y}`;
    })?.join(' ');

    return (
      <svg width="60" height="20" className="opacity-70">
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          points={points}
        />
      </svg>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
      {kpiData?.map((kpi) => (
        <div key={kpi?.id} className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset hover:shadow-neumorphic-elevated transition-all duration-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg bg-muted ${kpi?.color}`}>
                <Icon name={kpi?.icon} size={20} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">{kpi?.title}</h3>
                <div className="text-2xl font-bold text-foreground mt-1">{kpi?.value}</div>
              </div>
            </div>
            <div className="text-right">
              {renderSparkline(kpi?.sparklineData)}
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-1 text-sm ${
              kpi?.trend === 'up' ? 'text-success' : 'text-error'
            }`}>
              <Icon 
                name={kpi?.trend === 'up' ? 'ArrowUp' : 'ArrowDown'} 
                size={16} 
              />
              <span className="font-medium">{kpi?.change}</span>
            </div>
            <span className="text-xs text-muted-foreground">vs mes anterior</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RevenueKPICards;