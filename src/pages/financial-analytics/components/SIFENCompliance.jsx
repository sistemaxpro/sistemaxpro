import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SIFENCompliance = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  
  const complianceData = {
    overview: {
      totalInvoices: 2847,
      compliantInvoices: 2824,
      pendingInvoices: 18,
      errorInvoices: 5,
      complianceRate: 99.2
    },
    alerts: [
      {
        id: 1,
        type: 'error',
        tenant: 'TechCorp Solutions',
        invoice: 'FAC-2024-001234',
        issue: 'Error en formato de RUC del cliente',
        timestamp: '2024-10-25T18:30:00',
        priority: 'high'
      },
      {
        id: 2,
        type: 'warning',
        tenant: 'Retail Masters SA',
        invoice: 'FAC-2024-001235',
        issue: 'Certificado P12 próximo a vencer (5 días)',
        timestamp: '2024-10-25T16:45:00',
        priority: 'medium'
      },
      {
        id: 3,
        type: 'error',
        tenant: 'Finance Pro Ltd',
        invoice: 'FAC-2024-001236',
        issue: 'Conexión SIFEN interrumpida durante envío',
        timestamp: '2024-10-25T14:20:00',
        priority: 'high'
      },
      {
        id: 4,
        type: 'warning',
        tenant: 'Global Logistics',
        invoice: 'FAC-2024-001237',
        issue: 'Factura pendiente de autorización SIFEN',
        timestamp: '2024-10-25T12:15:00',
        priority: 'medium'
      }
    ],
    statusBreakdown: [
      { status: 'Autorizada', count: 2824, percentage: 99.2, color: '#10B981' },
      { status: 'Pendiente', count: 18, percentage: 0.6, color: '#F59E0B' },
      { status: 'Rechazada', count: 5, percentage: 0.2, color: '#EF4444' }
    ]
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error': return 'XCircle';
      case 'warning': return 'AlertTriangle';
      case 'info': return 'Info';
      default: return 'AlertCircle';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'error': return 'text-error bg-error/10 border-error/20';
      case 'warning': return 'text-warning bg-warning/10 border-warning/20';
      case 'info': return 'text-primary bg-primary/10 border-primary/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high': return 'bg-error text-error-foreground';
      case 'medium': return 'bg-warning text-warning-foreground';
      case 'low': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date?.toLocaleString('es-PY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Monitoreo de Cumplimiento SIFEN</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Estado de facturación electrónica y alertas de cumplimiento
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Icon name="FileText" size={16} />
            Reporte
          </Button>
          <Button variant="outline" size="sm">
            <Icon name="RefreshCw" size={16} />
            Actualizar
          </Button>
        </div>
      </div>
      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="FileCheck" size={16} className="text-success" />
            <span className="text-sm font-medium text-foreground">Tasa de Cumplimiento</span>
          </div>
          <div className="text-2xl font-bold text-success">
            {complianceData?.overview?.complianceRate}%
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {complianceData?.overview?.compliantInvoices} de {complianceData?.overview?.totalInvoices} facturas
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Clock" size={16} className="text-warning" />
            <span className="text-sm font-medium text-foreground">Pendientes</span>
          </div>
          <div className="text-2xl font-bold text-warning">
            {complianceData?.overview?.pendingInvoices}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Esperando autorización SIFEN
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="XCircle" size={16} className="text-error" />
            <span className="text-sm font-medium text-foreground">Con Errores</span>
          </div>
          <div className="text-2xl font-bold text-error">
            {complianceData?.overview?.errorInvoices}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Requieren corrección
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="BarChart3" size={16} className="text-primary" />
            <span className="text-sm font-medium text-foreground">Total Procesadas</span>
          </div>
          <div className="text-2xl font-bold text-foreground">
            {complianceData?.overview?.totalInvoices?.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Octubre 2024
          </div>
        </div>
      </div>
      {/* Status Breakdown */}
      <div className="mb-8">
        <h3 className="text-md font-semibold text-foreground mb-4">Distribución por Estado</h3>
        <div className="space-y-3">
          {complianceData?.statusBreakdown?.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: item?.color }}
                />
                <span className="font-medium text-foreground">{item?.status}</span>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  {item?.count?.toLocaleString()} facturas
                </span>
                <span className="font-semibold text-foreground">
                  {item?.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Alerts Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-md font-semibold text-foreground">Alertas Recientes</h3>
          <Button variant="ghost" size="sm">
            Ver todas las alertas
            <Icon name="ArrowRight" size={14} />
          </Button>
        </div>

        <div className="space-y-3">
          {complianceData?.alerts?.map((alert) => (
            <div key={alert?.id} className={`border rounded-lg p-4 ${getAlertColor(alert?.type)}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <Icon name={getAlertIcon(alert?.type)} size={20} />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium">{alert?.tenant}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(alert?.priority)}`}>
                        {alert?.priority === 'high' ? 'Alta' : alert?.priority === 'medium' ? 'Media' : 'Baja'}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{alert?.issue}</p>
                    <div className="flex items-center space-x-4 text-xs opacity-80">
                      <span>Factura: {alert?.invoice}</span>
                      <span>{formatTimestamp(alert?.timestamp)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="icon">
                    <Icon name="Eye" size={16} />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Icon name="MoreHorizontal" size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Última sincronización: 25 de octubre de 2024, 21:27</span>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span>Conectado a SIFEN</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SIFENCompliance;