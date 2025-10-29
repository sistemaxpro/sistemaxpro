import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RenewalCalendar = () => {
  const [selectedMonth, setSelectedMonth] = useState(10); // October 2024
  
  const renewalData = [
    {
      id: 1,
      tenant: 'TechCorp Solutions',
      plan: 'Enterprise',
      amount: 450000000,
      renewalDate: '2024-10-28',
      risk: 'high',
      daysLeft: 3,
      probability: 65
    },
    {
      id: 2,
      tenant: 'Retail Masters SA',
      plan: 'Professional',
      amount: 180000000,
      renewalDate: '2024-10-30',
      risk: 'medium',
      daysLeft: 5,
      probability: 85
    },
    {
      id: 3,
      tenant: 'Finance Pro Ltd',
      plan: 'Basic',
      amount: 75000000,
      renewalDate: '2024-11-02',
      risk: 'low',
      daysLeft: 8,
      probability: 95
    },
    {
      id: 4,
      tenant: 'Global Logistics',
      plan: 'Enterprise',
      amount: 620000000,
      renewalDate: '2024-11-05',
      risk: 'medium',
      daysLeft: 11,
      probability: 78
    },
    {
      id: 5,
      tenant: 'Healthcare Plus',
      plan: 'Professional',
      amount: 290000000,
      renewalDate: '2024-11-08',
      risk: 'low',
      daysLeft: 14,
      probability: 92
    },
    {
      id: 6,
      tenant: 'Education Hub',
      plan: 'Basic',
      amount: 95000000,
      renewalDate: '2024-11-12',
      risk: 'high',
      daysLeft: 18,
      probability: 58
    }
  ];

  const formatCurrency = (amount) => {
    return `₲ ${(amount / 1000000)?.toFixed(0)}M`;
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'high': return 'text-error bg-error/10 border-error/20';
      case 'medium': return 'text-warning bg-warning/10 border-warning/20';
      case 'low': return 'text-success bg-success/10 border-success/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'high': return 'AlertTriangle';
      case 'medium': return 'AlertCircle';
      case 'low': return 'CheckCircle';
      default: return 'Circle';
    }
  };

  const totalRenewalValue = renewalData?.reduce((sum, item) => sum + item?.amount, 0);
  const averageProbability = renewalData?.reduce((sum, item) => sum + item?.probability, 0) / renewalData?.length;

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Calendario de Renovaciones</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Próximas renovaciones y análisis de riesgo
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Icon name="Calendar" size={16} />
          Ver Todo
        </Button>
      </div>
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="DollarSign" size={16} className="text-primary" />
            <span className="text-sm font-medium text-foreground">Valor Total</span>
          </div>
          <div className="text-xl font-bold text-foreground">
            {formatCurrency(totalRenewalValue)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Próximos 30 días
          </div>
        </div>
        
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Target" size={16} className="text-success" />
            <span className="text-sm font-medium text-foreground">Prob. Promedio</span>
          </div>
          <div className="text-xl font-bold text-foreground">
            {averageProbability?.toFixed(0)}%
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Tasa de renovación esperada
          </div>
        </div>
      </div>
      {/* Renewal List */}
      <div className="space-y-3">
        {renewalData?.map((renewal) => (
          <div key={renewal?.id} className="border border-border rounded-lg p-4 hover:shadow-neumorphic-outset transition-all duration-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="font-medium text-foreground">{renewal?.tenant}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRiskColor(renewal?.risk)}`}>
                    <Icon name={getRiskIcon(renewal?.risk)} size={12} className="inline mr-1" />
                    {renewal?.risk === 'high' ? 'Alto Riesgo' : renewal?.risk === 'medium' ? 'Riesgo Medio' : 'Bajo Riesgo'}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Plan:</span>
                    <span className="ml-2 font-medium text-foreground">{renewal?.plan}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Valor:</span>
                    <span className="ml-2 font-medium text-foreground">{formatCurrency(renewal?.amount)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Renovación:</span>
                    <span className="ml-2 font-medium text-foreground">
                      {new Date(renewal.renewalDate)?.toLocaleDateString('es-PY')}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Probabilidad:</span>
                    <span className="ml-2 font-medium text-foreground">{renewal?.probability}%</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm font-medium text-foreground">
                  {renewal?.daysLeft} días
                </div>
                <div className="text-xs text-muted-foreground">restantes</div>
                
                {/* Progress Bar */}
                <div className="w-16 h-2 bg-muted rounded-full mt-2">
                  <div 
                    className={`h-full rounded-full ${
                      renewal?.probability >= 80 ? 'bg-success' : 
                      renewal?.probability >= 60 ? 'bg-warning' : 'bg-error'
                    }`}
                    style={{ width: `${renewal?.probability}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Mostrando 6 de 24 renovaciones próximas
          </span>
          <Button variant="ghost" size="sm">
            Ver todas las renovaciones
            <Icon name="ArrowRight" size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RenewalCalendar;