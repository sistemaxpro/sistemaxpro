import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AlertFeed = ({ onAlertAction }) => {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isConnected, setIsConnected] = useState(true);

  const alertTypes = {
    payment: { icon: 'CreditCard', color: 'text-error', bg: 'bg-error/10' },
    compliance: { icon: 'Shield', color: 'text-warning', bg: 'bg-warning/10' },
    system: { icon: 'AlertTriangle', color: 'text-warning', bg: 'bg-warning/10' },
    security: { icon: 'Lock', color: 'text-error', bg: 'bg-error/10' },
    usage: { icon: 'Activity', color: 'text-primary', bg: 'bg-primary/10' },
    support: { icon: 'HelpCircle', color: 'text-accent', bg: 'bg-accent/10' }
  };

  const severityLevels = {
    critical: { label: 'Crítico', color: 'bg-error text-error-foreground' },
    high: { label: 'Alto', color: 'bg-warning text-warning-foreground' },
    medium: { label: 'Medio', color: 'bg-accent text-accent-foreground' },
    low: { label: 'Bajo', color: 'bg-muted text-muted-foreground' }
  };

  useEffect(() => {
    const mockAlerts = [
      {
        id: 1,
        type: 'payment',
        severity: 'critical',
        tenant: 'ACME Corporation',
        title: 'Fallo en procesamiento de pago',
        message: 'El pago mensual de $2,450 USD ha fallado por tercera vez consecutiva.',
        timestamp: new Date(Date.now() - 300000),
        actions: ['retry_payment', 'contact_tenant', 'suspend_account'],
        isRead: false
      },
      {
        id: 2,
        type: 'compliance',
        severity: 'high',
        tenant: 'Tech Solutions Ltd',
        title: 'Certificado SIFEN próximo a vencer',
        message: 'El certificado P12 expira en 5 días. Se requiere renovación urgente.',
        timestamp: new Date(Date.now() - 900000),
        actions: ['renew_certificate', 'notify_tenant'],
        isRead: false
      },
      {
        id: 3,
        type: 'system',
        severity: 'medium',
        tenant: 'Global Retail Inc',
        title: 'Alto uso de CPU detectado',
        message: 'El servidor del tenant ha superado el 85% de uso de CPU durante 15 minutos.',
        timestamp: new Date(Date.now() - 1800000),
        actions: ['scale_resources', 'investigate'],
        isRead: true
      },
      {
        id: 4,
        type: 'usage',
        severity: 'low',
        tenant: 'Finance Pro SA',
        title: 'Límite de API próximo',
        message: 'El tenant ha usado el 90% de su cuota mensual de llamadas API.',
        timestamp: new Date(Date.now() - 3600000),
        actions: ['upgrade_plan', 'notify_usage'],
        isRead: true
      },
      {
        id: 5,
        type: 'support',
        severity: 'medium',
        tenant: 'Marketing Plus',
        title: 'Ticket de soporte escalado',
        message: 'Ticket #MP-2024-1156 ha sido escalado a nivel 2 por tiempo de respuesta.',
        timestamp: new Date(Date.now() - 7200000),
        actions: ['assign_specialist', 'priority_review'],
        isRead: false
      }
    ];

    setAlerts(mockAlerts);

    // Simulate WebSocket connection status
    const connectionInterval = setInterval(() => {
      setIsConnected(Math.random() > 0.1); // 90% uptime simulation
    }, 30000);

    return () => clearInterval(connectionInterval);
  }, []);

  const filteredAlerts = alerts?.filter(alert => 
    filter === 'all' || alert?.type === filter || alert?.severity === filter
  );

  const unreadCount = alerts?.filter(alert => !alert?.isRead)?.length;

  const handleAlertAction = (alertId, action) => {
    if (onAlertAction) {
      onAlertAction(alertId, action);
    }
    
    // Mark as read when action is taken
    setAlerts(prev => prev?.map(alert => 
      alert?.id === alertId ? { ...alert, isRead: true } : alert
    ));
  };

  const markAllAsRead = () => {
    setAlerts(prev => prev?.map(alert => ({ ...alert, isRead: true })));
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 60) return `hace ${minutes} min`;
    if (hours < 24) return `hace ${hours}h`;
    return timestamp?.toLocaleDateString('es-ES');
  };

  return (
    <div className="bg-card border rounded-lg shadow-neumorphic-outset h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-semibold text-foreground">Alertas en Tiempo Real</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-1 bg-error text-error-foreground text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={`flex items-center space-x-1 text-xs ${
              isConnected ? 'text-success' : 'text-error'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-success' : 'bg-error'
              }`} />
              <span>{isConnected ? 'Conectado' : 'Desconectado'}</span>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <Icon name="CheckCheck" size={16} />
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {['all', 'critical', 'high', 'payment', 'compliance', 'system']?.map(filterOption => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className={`px-3 py-1 text-xs rounded-full transition-colors ${
                filter === filterOption
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {filterOption === 'all' ? 'Todas' : 
               filterOption === 'critical' ? 'Críticas' :
               filterOption === 'high' ? 'Altas' :
               filterOption === 'payment' ? 'Pagos' :
               filterOption === 'compliance' ? 'Cumplimiento' :
               filterOption === 'system' ? 'Sistema' : filterOption}
            </button>
          ))}
        </div>
      </div>
      {/* Alert List */}
      <div className="flex-1 overflow-y-auto">
        {filteredAlerts?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <Icon name="CheckCircle" size={48} className="text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">Sin alertas</h4>
            <p className="text-sm text-muted-foreground">
              No hay alertas que coincidan con los filtros seleccionados.
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {filteredAlerts?.map(alert => {
              const alertConfig = alertTypes?.[alert?.type];
              const severityConfig = severityLevels?.[alert?.severity];
              
              return (
                <div
                  key={alert?.id}
                  className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-neumorphic-outset ${
                    alert?.isRead 
                      ? 'bg-background border-border opacity-75' :'bg-card border-border shadow-neumorphic-inset'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${alertConfig?.bg}`}>
                      <Icon name={alertConfig?.icon} size={16} className={alertConfig?.color} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-medium text-foreground truncate">
                            {alert?.title}
                          </h4>
                          <span className={`px-2 py-1 text-xs rounded-full ${severityConfig?.color}`}>
                            {severityConfig?.label}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatTimeAgo(alert?.timestamp)}
                        </span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mb-2">
                        <strong>{alert?.tenant}</strong> • {alert?.message}
                      </p>
                      
                      {alert?.actions && alert?.actions?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {alert?.actions?.slice(0, 2)?.map(action => (
                            <Button
                              key={action}
                              variant="outline"
                              size="xs"
                              onClick={() => handleAlertAction(alert?.id, action)}
                            >
                              {action === 'retry_payment' ? 'Reintentar Pago' :
                               action === 'contact_tenant' ? 'Contactar' :
                               action === 'suspend_account' ? 'Suspender' :
                               action === 'renew_certificate' ? 'Renovar' :
                               action === 'notify_tenant' ? 'Notificar' :
                               action === 'scale_resources' ? 'Escalar' :
                               action === 'investigate' ? 'Investigar' :
                               action === 'upgrade_plan' ? 'Actualizar Plan' :
                               action === 'notify_usage' ? 'Notificar Uso' :
                               action === 'assign_specialist' ? 'Asignar' :
                               action === 'priority_review' ? 'Revisar' : action}
                            </Button>
                          ))}
                          {alert?.actions?.length > 2 && (
                            <Button variant="ghost" size="xs">
                              +{alert?.actions?.length - 2} más
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertFeed;