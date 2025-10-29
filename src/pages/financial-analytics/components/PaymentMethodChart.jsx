import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import Icon from '../../../components/AppIcon';

const PaymentMethodChart = () => {
  const paymentData = [
    { 
      name: 'Tarjeta de Crédito', 
      value: 45.2, 
      amount: 1287450000,
      color: '#3B82F6',
      icon: 'CreditCard'
    },
    { 
      name: 'Transferencia Bancaria', 
      value: 28.7, 
      amount: 817890000,
      color: '#10B981',
      icon: 'Building2'
    },
    { 
      name: 'Débito Automático', 
      value: 18.3, 
      amount: 521340000,
      color: '#F59E0B',
      icon: 'Repeat'
    },
    { 
      name: 'Billetera Digital', 
      value: 5.8, 
      amount: 165240000,
      color: '#8B5CF6',
      icon: 'Smartphone'
    },
    { 
      name: 'Otros', 
      value: 2.0, 
      amount: 56980000,
      color: '#6B7280',
      icon: 'MoreHorizontal'
    }
  ];

  const formatCurrency = (value) => {
    return `₲ ${(value / 1000000)?.toFixed(0)}M`;
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-neumorphic-elevated">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name={data?.icon} size={16} color={data?.color} />
            <span className="font-medium text-popover-foreground">{data?.name}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            <div>Porcentaje: {data?.value}%</div>
            <div>Monto: {formatCurrency(data?.amount)}</div>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => {
    return (
      <div className="space-y-2 mt-4">
        {payload?.map((entry, index) => {
          const data = paymentData?.find(item => item?.color === entry?.color);
          return (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: entry?.color }}
                />
                <Icon name={data?.icon} size={14} className="text-muted-foreground" />
                <span className="text-foreground">{entry?.value}</span>
              </div>
              <div className="text-right">
                <div className="font-medium text-foreground">{data?.value}%</div>
                <div className="text-xs text-muted-foreground">
                  {formatCurrency(data?.amount)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Métodos de Pago</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Distribución por tipo de pago
          </p>
        </div>
        <Icon name="PieChart" size={20} className="text-muted-foreground" />
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={paymentData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {paymentData?.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry?.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <CustomLegend payload={paymentData?.map(item => ({ value: item?.name, color: item?.color }))} />
      <div className="mt-6 pt-4 border-t border-border">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Total Procesado:</span>
            <div className="font-semibold text-foreground">₲ 2,848M</div>
          </div>
          <div>
            <span className="text-muted-foreground">Tasa de Éxito:</span>
            <div className="font-semibold text-success">97.8%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodChart;