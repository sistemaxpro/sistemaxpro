import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RevenueChart = () => {
  const [selectedFilters, setSelectedFilters] = useState({
    basic: true,
    professional: true,
    enterprise: true,
    paraguay: true,
    brazil: true,
    argentina: true
  });

  const chartData = [
    {
      month: 'Ene 2024',
      basic: 850000000,
      professional: 1200000000,
      enterprise: 650000000,
      paraguay: 1800000000,
      brazil: 600000000,
      argentina: 300000000
    },
    {
      month: 'Feb 2024',
      basic: 920000000,
      professional: 1350000000,
      enterprise: 720000000,
      paraguay: 1950000000,
      brazil: 680000000,
      argentina: 360000000
    },
    {
      month: 'Mar 2024',
      basic: 880000000,
      professional: 1280000000,
      enterprise: 690000000,
      paraguay: 1850000000,
      brazil: 650000000,
      argentina: 350000000
    },
    {
      month: 'Abr 2024',
      basic: 950000000,
      professional: 1420000000,
      enterprise: 780000000,
      paraguay: 2100000000,
      brazil: 720000000,
      argentina: 330000000
    },
    {
      month: 'May 2024',
      basic: 1020000000,
      professional: 1580000000,
      enterprise: 850000000,
      paraguay: 2300000000,
      brazil: 800000000,
      argentina: 350000000
    },
    {
      month: 'Jun 2024',
      basic: 1080000000,
      professional: 1650000000,
      enterprise: 920000000,
      paraguay: 2450000000,
      brazil: 850000000,
      argentina: 350000000
    },
    {
      month: 'Jul 2024',
      basic: 1150000000,
      professional: 1720000000,
      enterprise: 980000000,
      paraguay: 2600000000,
      brazil: 900000000,
      argentina: 350000000
    },
    {
      month: 'Ago 2024',
      basic: 1200000000,
      professional: 1800000000,
      enterprise: 1050000000,
      paraguay: 2750000000,
      brazil: 950000000,
      argentina: 350000000
    },
    {
      month: 'Sep 2024',
      basic: 1280000000,
      professional: 1880000000,
      enterprise: 1120000000,
      paraguay: 2900000000,
      brazil: 1000000000,
      argentina: 380000000
    },
    {
      month: 'Oct 2024',
      basic: 1350000000,
      professional: 1950000000,
      enterprise: 1200000000,
      paraguay: 3100000000,
      brazil: 1050000000,
      argentina: 350000000
    }
  ];

  const legendItems = [
    { key: 'basic', label: 'Plan Básico', color: '#3B82F6', category: 'plan' },
    { key: 'professional', label: 'Plan Profesional', color: '#10B981', category: 'plan' },
    { key: 'enterprise', label: 'Plan Enterprise', color: '#8B5CF6', category: 'plan' },
    { key: 'paraguay', label: 'Paraguay', color: '#F59E0B', category: 'region' },
    { key: 'brazil', label: 'Brasil', color: '#EF4444', category: 'region' },
    { key: 'argentina', label: 'Argentina', color: '#6B7280', category: 'region' }
  ];

  const toggleFilter = (key) => {
    setSelectedFilters(prev => ({
      ...prev,
      [key]: !prev?.[key]
    }));
  };

  const formatCurrency = (value) => {
    return `₲ ${(value / 1000000)?.toFixed(0)}M`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-4 shadow-neumorphic-elevated">
          <p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <div key={index} className="flex items-center justify-between space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: entry?.color }}
                />
                <span className="text-muted-foreground">{entry?.name}:</span>
              </div>
              <span className="font-medium text-popover-foreground">
                {formatCurrency(entry?.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Análisis de Ingresos por Segmento</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Desglose de ingresos por planes de suscripción y regiones geográficas
          </p>
        </div>
        
        <div className="flex items-center space-x-2 mt-4 lg:mt-0">
          <Button variant="outline" size="sm">
            <Icon name="Download" size={16} />
            Exportar
          </Button>
          <Button variant="outline" size="sm">
            <Icon name="RefreshCw" size={16} />
            Actualizar
          </Button>
        </div>
      </div>
      {/* Interactive Legend */}
      <div className="mb-6">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          {legendItems?.map((item) => (
            <button
              key={item?.key}
              onClick={() => toggleFilter(item?.key)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 ${
                selectedFilters?.[item?.key]
                  ? 'bg-primary/10 border-primary text-primary' :'bg-muted border-border text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: selectedFilters?.[item?.key] ? item?.color : '#9CA3AF' }}
              />
              <span className="text-sm font-medium">{item?.label}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Chart */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="month" 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Plan Areas */}
            {selectedFilters?.basic && (
              <Area
                type="monotone"
                dataKey="basic"
                stackId="1"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.6}
                name="Plan Básico"
              />
            )}
            {selectedFilters?.professional && (
              <Area
                type="monotone"
                dataKey="professional"
                stackId="1"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.6}
                name="Plan Profesional"
              />
            )}
            {selectedFilters?.enterprise && (
              <Area
                type="monotone"
                dataKey="enterprise"
                stackId="1"
                stroke="#8B5CF6"
                fill="#8B5CF6"
                fillOpacity={0.6}
                name="Plan Enterprise"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 text-xs text-muted-foreground">
        Última actualización: 25 de octubre de 2024, 21:27 • Datos en Guaraníes (PYG)
      </div>
    </div>
  );
};

export default RevenueChart;