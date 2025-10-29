import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SifenStatusMonitor = ({ className = '' }) => {
  const [refreshing, setRefreshing] = useState(false);

  const sifenStatus = {
    apiStatus: 'operational',
    lastSync: '2025-10-25 21:25:00',
    processingDelay: 2.3,
    successRate: 98.7,
    totalRequests: 15847,
    failedRequests: 206,
    avgResponseTime: 1.2
  };

  const recentActivity = [
    {
      id: 1,
      type: 'success',
      message: 'Factura electrónica procesada exitosamente',
      tenant: 'ACME Corporation',
      timestamp: '21:25:32',
      invoiceNumber: 'FE-001-0012847'
    },
    {
      id: 2,
      type: 'retry',
      message: 'Reintentando envío por timeout de API',
      tenant: 'Tech Solutions Ltd',
      timestamp: '21:24:15',
      invoiceNumber: 'FE-002-0008934'
    },
    {
      id: 3,
      type: 'error',
      message: 'Error de validación en certificado digital',
      tenant: 'Global Retail Inc',
      timestamp: '21:23:08',
      invoiceNumber: 'FE-003-0005621'
    },
    {
      id: 4,
      type: 'success',
      message: 'Nota de crédito electrónica aprobada',
      tenant: 'Finance Pro SA',
      timestamp: '21:22:45',
      invoiceNumber: 'NC-004-0001234'
    },
    {
      id: 5,
      type: 'warning',
      message: 'Certificado próximo a vencer (15 días)',
      tenant: 'ACME Corporation',
      timestamp: '21:20:12',
      invoiceNumber: 'CERT-WARNING'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-success bg-success/10 border-success/20';
      case 'degraded':
        return 'text-warning bg-warning/10 border-warning/20';
      case 'down':
        return 'text-error bg-error/10 border-error/20';
      default:
        return 'text-muted-foreground bg-muted/50 border-border';
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'success':
        return { icon: 'CheckCircle', color: 'text-success' };
      case 'error':
        return { icon: 'XCircle', color: 'text-error' };
      case 'warning':
        return { icon: 'AlertTriangle', color: 'text-warning' };
      case 'retry':
        return { icon: 'RotateCcw', color: 'text-primary' };
      default:
        return { icon: 'Info', color: 'text-muted-foreground' };
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  return (
    <div className={`bg-card border border-border rounded-lg shadow-neumorphic-outset ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Monitor SIFEN</h3>
            <p className="text-sm text-muted-foreground">Estado de integración y procesamiento</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            loading={refreshing}
            iconName="RefreshCw"
          >
            Actualizar
          </Button>
        </div>

        {/* API Status */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(sifenStatus?.apiStatus)}`}>
              <Icon name="Zap" size={14} className="mr-1" />
              Operacional
            </div>
            <p className="text-xs text-muted-foreground mt-1">Estado API</p>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground">{sifenStatus?.successRate}%</div>
            <p className="text-xs text-muted-foreground">Tasa de éxito</p>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground">{sifenStatus?.processingDelay}s</div>
            <p className="text-xs text-muted-foreground">Retraso promedio</p>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground">{sifenStatus?.avgResponseTime}s</div>
            <p className="text-xs text-muted-foreground">Tiempo respuesta</p>
          </div>
        </div>

        {/* Processing Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">{sifenStatus?.totalRequests?.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Solicitudes totales</div>
              </div>
              <Icon name="Send" size={24} className="text-primary" />
            </div>
          </div>
          
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-error">{sifenStatus?.failedRequests}</div>
                <div className="text-sm text-muted-foreground">Solicitudes fallidas</div>
              </div>
              <Icon name="AlertCircle" size={24} className="text-error" />
            </div>
          </div>
          
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Última sincronización</div>
                <div className="text-sm font-medium text-foreground">{sifenStatus?.lastSync}</div>
              </div>
              <Icon name="Clock" size={24} className="text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>
      {/* Recent Activity */}
      <div className="p-6">
        <h4 className="text-md font-semibold text-foreground mb-4">Actividad Reciente</h4>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {recentActivity?.map((activity) => {
            const { icon, color } = getActivityIcon(activity?.type);
            
            return (
              <div key={activity?.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/30 transition-colors">
                <div className={`p-1.5 rounded-full bg-muted/50 ${color}`}>
                  <Icon name={icon} size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-foreground truncate">
                      {activity?.message}
                    </p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                      {activity?.timestamp}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <span>{activity?.tenant}</span>
                    <span>•</span>
                    <span>{activity?.invoiceNumber}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="p-4 border-t border-border">
        <Button variant="outline" fullWidth>
          Ver Registro Completo de SIFEN
        </Button>
      </div>
    </div>
  );
};

export default SifenStatusMonitor;