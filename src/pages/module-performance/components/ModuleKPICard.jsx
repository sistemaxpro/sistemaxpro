import React from 'react';
import Icon from '../../../components/AppIcon';

const ModuleKPICard = ({ title, value, change, trend, icon, color = 'primary' }) => {
  const isPositive = change >= 0;
  const trendIcon = trend === 'up' ? 'TrendingUp' : trend === 'down' ? 'TrendingDown' : 'Minus';
  
  const colorClasses = {
    primary: 'bg-primary text-primary-foreground',
    success: 'bg-success text-success-foreground',
    warning: 'bg-warning text-warning-foreground',
    accent: 'bg-accent text-accent-foreground'
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset hover:shadow-neumorphic-elevated transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg ${colorClasses?.[color]} flex items-center justify-center`}>
          <Icon name={icon} size={24} />
        </div>
        <div className={`flex items-center space-x-1 text-sm ${
          isPositive ? 'text-success' : 'text-error'
        }`}>
          <Icon name={trendIcon} size={16} />
          <span className="font-medium">{Math.abs(change)}%</span>
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-foreground mb-1">{value}</h3>
        <p className="text-sm text-muted-foreground">{title}</p>
      </div>
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground">
          {isPositive ? 'Incremento' : 'Disminución'} desde el período anterior
        </p>
      </div>
    </div>
  );
};

export default ModuleKPICard;