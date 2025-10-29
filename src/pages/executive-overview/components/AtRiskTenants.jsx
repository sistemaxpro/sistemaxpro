import React from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';

const AtRiskTenants = ({ tenants, className = '' }) => {
  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'text-error bg-error/10';
      case 'medium': return 'text-warning bg-warning/10';
      case 'low': return 'text-accent bg-accent/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getRiskIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'AlertTriangle';
      case 'medium': return 'AlertCircle';
      case 'low': return 'Info';
      default: return 'Circle';
    }
  };

  const getRiskText = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'Alto Riesgo';
      case 'medium': return 'Riesgo Medio';
      case 'low': return 'Bajo Riesgo';
      default: return 'Sin Riesgo';
    }
  };

  return (
    <div className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Inquilinos en Riesgo</h3>
          <p className="text-sm text-muted-foreground">Requieren atención inmediata</p>
        </div>
        <Icon name="AlertTriangle" size={20} className="text-warning" />
      </div>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {tenants?.map((tenant) => (
          <div 
            key={tenant?.id} 
            className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <div className="flex-shrink-0">
              <Image
                src={tenant?.logo}
                alt={tenant?.logoAlt}
                className="w-12 h-12 rounded-lg object-cover"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-medium text-foreground truncate">
                  {tenant?.name}
                </h4>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(tenant?.riskLevel)}`}>
                  <Icon name={getRiskIcon(tenant?.riskLevel)} size={12} className="mr-1" />
                  {getRiskText(tenant?.riskLevel)}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Último pago: {tenant?.lastPayment}</span>
                <span>Uso: {tenant?.usagePercent}%</span>
              </div>
              
              <div className="mt-2">
                <div className="flex items-center space-x-2 text-xs">
                  <Icon name="Users" size={12} />
                  <span>{tenant?.activeUsers} usuarios activos</span>
                  <Icon name="Calendar" size={12} className="ml-2" />
                  <span>Vence: {tenant?.subscriptionEnd}</span>
                </div>
              </div>
            </div>
            
            <div className="flex-shrink-0">
              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                <Icon name="ChevronRight" size={16} className="text-muted-foreground" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-border">
        <button className="w-full text-sm text-primary hover:text-primary/80 font-medium transition-colors">
          Ver todos los inquilinos en riesgo
        </button>
      </div>
    </div>
  );
};

export default AtRiskTenants;