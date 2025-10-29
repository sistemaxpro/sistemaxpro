import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AlertsFeed = ({ alerts, className = '' }) => {
  const [filter, setFilter] = useState('all');

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-error/10 border-error/20 text-error';
      case 'high':
        return 'bg-warning/10 border-warning/20 text-warning';
      case 'medium':
        return 'bg-primary/10 border-primary/20 text-primary';
      case 'low':
        return 'bg-success/10 border-success/20 text-success';
      default:
        return 'bg-muted/50 border-border text-muted-foreground';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return 'AlertTriangle';
      case 'high':
        return 'AlertCircle';
      case 'medium':
        return 'Info';
      case 'low':
        return 'CheckCircle';
      default:
        return 'Bell';
    }
  };

  const filteredAlerts = filter === 'all' 
    ? alerts 
    : alerts?.filter(alert => alert?.severity === filter);

  const filterOptions = [
    { value: 'all', label: 'Todas', count: alerts?.length },
    { value: 'critical', label: 'Críticas', count: alerts?.filter(a => a?.severity === 'critical')?.length },
    { value: 'high', label: 'Altas', count: alerts?.filter(a => a?.severity === 'high')?.length },
    { value: 'medium', label: 'Medias', count: alerts?.filter(a => a?.severity === 'medium')?.length }
  ];

  return (
    <div className={`bg-card border border-border rounded-lg shadow-neumorphic-outset ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Alertas de Cumplimiento</h3>
            <p className="text-sm text-muted-foreground">Notificaciones regulatorias prioritarias</p>
          </div>
          <Button variant="ghost" size="icon">
            <Icon name="Settings" size={16} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterOptions?.map((option) => (
            <button
              key={option?.value}
              onClick={() => setFilter(option?.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === option?.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {option?.label} ({option?.count})
            </button>
          ))}
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {filteredAlerts?.length === 0 ? (
          <div className="p-6 text-center">
            <Icon name="CheckCircle" size={48} className="mx-auto text-success mb-3" />
            <p className="text-sm text-muted-foreground">No hay alertas para mostrar</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredAlerts?.map((alert) => (
              <div
                key={alert?.id}
                className="p-4 border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${getSeverityColor(alert?.severity)}`}>
                    <Icon name={getSeverityIcon(alert?.severity)} size={16} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-foreground truncate">
                        {alert?.title}
                      </h4>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {alert?.time}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {alert?.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
                          {alert?.tenant}
                        </span>
                        <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
                          {alert?.category}
                        </span>
                      </div>
                      
                      {alert?.actionRequired && (
                        <Button variant="outline" size="xs">
                          Resolver
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-4 border-t border-border">
        <Button variant="outline" fullWidth>
          Ver Todas las Alertas
        </Button>
      </div>
    </div>
  );
};

export default AlertsFeed;