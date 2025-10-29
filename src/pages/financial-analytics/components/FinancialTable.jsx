import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const FinancialTable = () => {
  const [sortField, setSortField] = useState('revenue');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filterPlan, setFilterPlan] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');

  const tableData = [
    {
      id: 1,
      tenant: 'TechCorp Solutions',
      plan: 'Enterprise',
      region: 'Paraguay',
      revenue: 450000000,
      churn: -2.1,
      expansion: 15.8,
      contraction: -3.2,
      mrr: 37500000,
      arr: 450000000,
      paymentMethod: 'Transferencia',
      lastPayment: '2024-10-20',
      status: 'active'
    },
    {
      id: 2,
      tenant: 'Retail Masters SA',
      plan: 'Professional',
      region: 'Brasil',
      revenue: 180000000,
      churn: -5.4,
      expansion: 8.2,
      contraction: -1.8,
      mrr: 15000000,
      arr: 180000000,
      paymentMethod: 'Tarjeta Crédito',
      lastPayment: '2024-10-22',
      status: 'active'
    },
    {
      id: 3,
      tenant: 'Finance Pro Ltd',
      plan: 'Basic',
      region: 'Argentina',
      revenue: 75000000,
      churn: -8.7,
      expansion: 3.1,
      contraction: -0.5,
      mrr: 6250000,
      arr: 75000000,
      paymentMethod: 'Débito Auto',
      lastPayment: '2024-10-18',
      status: 'warning'
    },
    {
      id: 4,
      tenant: 'Global Logistics',
      plan: 'Enterprise',
      region: 'Paraguay',
      revenue: 620000000,
      churn: -1.2,
      expansion: 22.5,
      contraction: -2.8,
      mrr: 51666667,
      arr: 620000000,
      paymentMethod: 'Transferencia',
      lastPayment: '2024-10-25',
      status: 'active'
    },
    {
      id: 5,
      tenant: 'Healthcare Plus',
      plan: 'Professional',
      region: 'Paraguay',
      revenue: 290000000,
      churn: -3.8,
      expansion: 12.4,
      contraction: -1.9,
      mrr: 24166667,
      arr: 290000000,
      paymentMethod: 'Tarjeta Crédito',
      lastPayment: '2024-10-23',
      status: 'active'
    },
    {
      id: 6,
      tenant: 'Education Hub',
      plan: 'Basic',
      region: 'Brasil',
      revenue: 95000000,
      churn: -12.3,
      expansion: 1.8,
      contraction: -0.8,
      mrr: 7916667,
      arr: 95000000,
      paymentMethod: 'Billetera Digital',
      lastPayment: '2024-10-15',
      status: 'risk'
    },
    {
      id: 7,
      tenant: 'Manufacturing Co',
      plan: 'Enterprise',
      region: 'Argentina',
      revenue: 380000000,
      churn: -2.9,
      expansion: 18.7,
      contraction: -4.1,
      mrr: 31666667,
      arr: 380000000,
      paymentMethod: 'Transferencia',
      lastPayment: '2024-10-21',
      status: 'active'
    },
    {
      id: 8,
      tenant: 'StartupTech Inc',
      plan: 'Professional',
      region: 'Paraguay',
      revenue: 145000000,
      churn: -6.2,
      expansion: 5.9,
      contraction: -2.1,
      mrr: 12083333,
      arr: 145000000,
      paymentMethod: 'Tarjeta Crédito',
      lastPayment: '2024-10-24',
      status: 'active'
    }
  ];

  const planOptions = [
    { value: 'all', label: 'Todos los Planes' },
    { value: 'Basic', label: 'Plan Básico' },
    { value: 'Professional', label: 'Plan Profesional' },
    { value: 'Enterprise', label: 'Plan Enterprise' }
  ];

  const regionOptions = [
    { value: 'all', label: 'Todas las Regiones' },
    { value: 'Paraguay', label: 'Paraguay' },
    { value: 'Brasil', label: 'Brasil' },
    { value: 'Argentina', label: 'Argentina' }
  ];

  const formatCurrency = (amount) => {
    return `₲ ${(amount / 1000000)?.toFixed(1)}M`;
  };

  const formatPercentage = (value) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value?.toFixed(1)}%`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-success bg-success/10';
      case 'warning': return 'text-warning bg-warning/10';
      case 'risk': return 'text-error bg-error/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'warning': return 'Atención';
      case 'risk': return 'Riesgo';
      default: return 'Desconocido';
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return 'ArrowUpDown';
    return sortDirection === 'asc' ? 'ArrowUp' : 'ArrowDown';
  };

  const filteredData = tableData?.filter(item => {
    if (filterPlan !== 'all' && item?.plan !== filterPlan) return false;
    if (filterRegion !== 'all' && item?.region !== filterRegion) return false;
    return true;
  });

  const sortedData = [...filteredData]?.sort((a, b) => {
    const aValue = a?.[sortField];
    const bValue = b?.[sortField];
    const multiplier = sortDirection === 'asc' ? 1 : -1;
    
    if (typeof aValue === 'string') {
      return aValue?.localeCompare(bValue) * multiplier;
    }
    return (aValue - bValue) * multiplier;
  });

  return (
    <div className="bg-card border border-border rounded-lg shadow-neumorphic-outset">
      <div className="p-6 border-b border-border">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Análisis Detallado de Suscripciones</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Métricas financieras por tenant con análisis de churn y expansión
            </p>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Select
              options={planOptions}
              value={filterPlan}
              onChange={setFilterPlan}
              className="w-48"
            />
            <Select
              options={regionOptions}
              value={filterRegion}
              onChange={setFilterRegion}
              className="w-48"
            />
            <Button variant="outline" size="sm">
              <Icon name="Download" size={16} />
              Exportar
            </Button>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/30">
            <tr>
              <th className="text-left p-4 font-medium text-foreground">
                <button 
                  onClick={() => handleSort('tenant')}
                  className="flex items-center space-x-1 hover:text-primary transition-colors"
                >
                  <span>Tenant</span>
                  <Icon name={getSortIcon('tenant')} size={14} />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-foreground">Plan</th>
              <th className="text-left p-4 font-medium text-foreground">Región</th>
              <th className="text-right p-4 font-medium text-foreground">
                <button 
                  onClick={() => handleSort('revenue')}
                  className="flex items-center space-x-1 hover:text-primary transition-colors ml-auto"
                >
                  <span>Ingresos Anuales</span>
                  <Icon name={getSortIcon('revenue')} size={14} />
                </button>
              </th>
              <th className="text-right p-4 font-medium text-foreground">
                <button 
                  onClick={() => handleSort('mrr')}
                  className="flex items-center space-x-1 hover:text-primary transition-colors ml-auto"
                >
                  <span>MRR</span>
                  <Icon name={getSortIcon('mrr')} size={14} />
                </button>
              </th>
              <th className="text-right p-4 font-medium text-foreground">
                <button 
                  onClick={() => handleSort('churn')}
                  className="flex items-center space-x-1 hover:text-primary transition-colors ml-auto"
                >
                  <span>Churn</span>
                  <Icon name={getSortIcon('churn')} size={14} />
                </button>
              </th>
              <th className="text-right p-4 font-medium text-foreground">
                <button 
                  onClick={() => handleSort('expansion')}
                  className="flex items-center space-x-1 hover:text-primary transition-colors ml-auto"
                >
                  <span>Expansión</span>
                  <Icon name={getSortIcon('expansion')} size={14} />
                </button>
              </th>
              <th className="text-center p-4 font-medium text-foreground">Estado</th>
              <th className="text-center p-4 font-medium text-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sortedData?.map((row, index) => (
              <tr key={row?.id} className={`border-t border-border hover:bg-muted/20 transition-colors ${
                index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
              }`}>
                <td className="p-4">
                  <div>
                    <div className="font-medium text-foreground">{row?.tenant}</div>
                    <div className="text-sm text-muted-foreground">{row?.paymentMethod}</div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                    {row?.plan}
                  </span>
                </td>
                <td className="p-4 text-foreground">{row?.region}</td>
                <td className="p-4 text-right">
                  <div className="font-semibold text-foreground">{formatCurrency(row?.revenue)}</div>
                  <div className="text-sm text-muted-foreground">
                    Último: {new Date(row.lastPayment)?.toLocaleDateString('es-PY')}
                  </div>
                </td>
                <td className="p-4 text-right font-medium text-foreground">
                  {formatCurrency(row?.mrr)}
                </td>
                <td className="p-4 text-right">
                  <span className={`font-medium ${row?.churn < -5 ? 'text-error' : row?.churn < -2 ? 'text-warning' : 'text-success'}`}>
                    {formatPercentage(row?.churn)}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <span className={`font-medium ${row?.expansion > 15 ? 'text-success' : row?.expansion > 5 ? 'text-primary' : 'text-muted-foreground'}`}>
                    {formatPercentage(row?.expansion)}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(row?.status)}`}>
                    {getStatusLabel(row?.status)}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <Button variant="ghost" size="icon">
                      <Icon name="Eye" size={16} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Icon name="Edit" size={16} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Icon name="MoreHorizontal" size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-border bg-muted/20">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Mostrando {sortedData?.length} de {tableData?.length} registros</span>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" disabled>
              <Icon name="ChevronLeft" size={16} />
              Anterior
            </Button>
            <span className="px-3 py-1 bg-primary text-primary-foreground rounded">1</span>
            <Button variant="outline" size="sm">
              Siguiente
              <Icon name="ChevronRight" size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialTable;