import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle, Info } from 'lucide-react';

const severityStyles = {
  high: {
    wrapper: 'bg-red-50 border-red-200',
    badge: 'bg-red-600 text-white',
    icon: <AlertTriangle className="h-5 w-5 text-red-600" />
  },
  medium: {
    wrapper: 'bg-yellow-50 border-yellow-200',
    badge: 'bg-yellow-600 text-white',
    icon: <AlertCircle className="h-5 w-5 text-yellow-600" />
  },
  low: {
    wrapper: 'bg-blue-50 border-blue-200',
    badge: 'bg-blue-600 text-white',
    icon: <Info className="h-5 w-5 text-blue-600" />
  },
  success: {
    wrapper: 'bg-green-50 border-green-200',
    badge: 'bg-green-600 text-white',
    icon: <CheckCircle className="h-5 w-5 text-green-600" />
  }
};

const AlertsPanel = ({ contact, transactions = [], summary }) => {
  const pendingInvoices = transactions?.filter(
    (t) => t?.transaction_type === 'invoice' && t?.transaction_status === 'pending'
  );

  const overdueInvoices = pendingInvoices?.filter((t) => {
    if (!t?.due_date) return false;
    return new Date(t.due_date) < new Date();
  });

  const alerts = [];

  if (overdueInvoices?.length) {
    alerts.push({
      id: 'overdue',
      title: 'Facturas vencidas',
      description: `${overdueInvoices.length} documento${overdueInvoices.length !== 1 ? 's' : ''} requieren atención inmediata.`,
      severity: 'high',
      meta: `Monto pendiente: ₲${overdueInvoices
        .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0)
        .toLocaleString('es-PY')}`
    });
  }

  if (summary?.metrics?.pendingAmount > 0 && !overdueInvoices?.length) {
    alerts.push({
      id: 'pending',
      title: 'Saldo pendiente',
      description: `Existen ₲${summary.metrics.pendingAmount.toLocaleString('es-PY')} por cobrar.`,
      severity: 'medium'
    });
  }

  if ((summary?.metrics?.relationshipScore || 0) < 50) {
    alerts.push({
      id: 'relationship',
      title: 'Relación en riesgo',
      description:
        'El puntaje de relación es bajo. Sugerimos programar un seguimiento comercial.',
      severity: 'medium'
    });
  }

  if (contact?.credit_limit) {
    const currentBalance = summary?.metrics?.currentBalance || 0;
    const available = Number(contact.credit_limit) - currentBalance;
    if (available <= 0) {
      alerts.push({
        id: 'credit-limit',
        title: 'Límite de crédito excedido',
        description: 'El cliente superó el límite de crédito acordado.',
        severity: 'high'
      });
    } else if (available < contact.credit_limit * 0.2) {
      alerts.push({
        id: 'credit-warning',
        title: 'Crédito cercano al límite',
        description: `Crédito disponible estimado: ₲${available.toLocaleString('es-PY')}.`,
        severity: 'medium'
      });
    }
  }

  if (!alerts.length) {
    alerts.push({
      id: 'all-good',
      title: 'Sin alertas críticas',
      description: 'No se detectaron situaciones urgentes para este contacto.',
      severity: 'success'
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas y seguimiento</h3>
      <div className="space-y-3">
        {alerts.map((alert) => {
          const style = severityStyles[alert.severity] || severityStyles.low;

          return (
            <div
              key={alert.id}
              className={`rounded-lg border px-4 py-3 ${style.wrapper}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1">{style.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-900">
                      {alert.title}
                    </h4>
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${style.badge}`}>
                      {alert.severity === 'high'
                        ? 'Alta'
                        : alert.severity === 'medium'
                        ? 'Media'
                        : alert.severity === 'low'
                        ? 'Baja'
                        : 'OK'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-700">{alert.description}</p>
                  {alert.meta && (
                    <p className="mt-1 text-xs text-gray-500">{alert.meta}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertsPanel;
