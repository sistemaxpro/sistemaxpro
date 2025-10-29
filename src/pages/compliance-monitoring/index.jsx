import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

import ComplianceMetricsCard from './components/ComplianceMetricsCard';
import ComplianceTimelineChart from './components/ComplianceTimelineChart';
import AlertsFeed from './components/AlertsFeed';
import ComplianceTable from './components/ComplianceTable';
import SifenStatusMonitor from './components/SifenStatusMonitor';

const ComplianceMonitoring = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [regulationType, setRegulationType] = useState('all');

  // Mock data for compliance metrics
  const complianceMetrics = [
    {
      title: 'Puntuación de Cumplimiento',
      value: '94.2%',
      subtitle: 'Promedio general de cumplimiento',
      trend: 'up',
      trendValue: '+2.1%',
      status: 'success',
      icon: 'Shield'
    },
    {
      title: 'Facturas SIFEN Pendientes',
      value: '23',
      subtitle: 'Requieren procesamiento urgente',
      trend: 'down',
      trendValue: '-8',
      status: 'warning',
      icon: 'FileText'
    },
    {
      title: 'Certificados por Vencer',
      value: '5',
      subtitle: 'Próximos 30 días',
      trend: 'up',
      trendValue: '+2',
      status: 'critical',
      icon: 'AlertTriangle'
    },
    {
      title: 'Auditorías Completadas',
      value: '98.7%',
      subtitle: 'Trazabilidad de auditoría',
      trend: 'up',
      trendValue: '+1.3%',
      status: 'success',
      icon: 'CheckCircle'
    },
    {
      title: 'Violaciones Regulatorias',
      value: '2',
      subtitle: 'Requieren atención inmediata',
      trend: 'down',
      trendValue: '-3',
      status: 'critical',
      icon: 'XCircle'
    },
    {
      title: 'Tiempo de Actividad',
      value: '99.9%',
      subtitle: 'Disponibilidad del sistema',
      trend: 'up',
      trendValue: '+0.1%',
      status: 'success',
      icon: 'Activity'
    }
  ];

  // Mock data for timeline chart
  const timelineData = [
    { date: '01/10', sifen: 95, audit: 98, certificates: 92 },
    { date: '05/10', sifen: 93, audit: 97, certificates: 89 },
    { date: '10/10', sifen: 96, audit: 99, certificates: 94 },
    { date: '15/10', sifen: 94, audit: 96, certificates: 87 },
    { date: '20/10', sifen: 97, audit: 98, certificates: 91 },
    { date: '25/10', sifen: 95, audit: 99, certificates: 93 }
  ];

  // Mock data for alerts
  const alertsData = [
    {
      id: 1,
      title: 'Certificado Digital Próximo a Vencer',
      description: 'El certificado P12 de ACME Corporation vence en 15 días. Se requiere renovación urgente para mantener la facturación electrónica.',
      severity: 'critical',
      time: '5 min',
      tenant: 'ACME Corp',
      category: 'Certificados',
      actionRequired: true
    },
    {
      id: 2,
      title: 'Falla en Procesamiento SIFEN',
      description: 'Error en el envío de facturas electrónicas. 12 facturas pendientes de procesamiento por timeout de API.',
      severity: 'high',
      time: '15 min',
      tenant: 'Tech Solutions',
      category: 'SIFEN',
      actionRequired: true
    },
    {
      id: 3,
      title: 'Auditoría Programada Pendiente',
      description: 'La auditoría trimestral de Global Retail Inc está programada para mañana. Verificar preparación de documentos.',
      severity: 'medium',
      time: '1 hora',
      tenant: 'Global Retail',
      category: 'Auditoría',
      actionRequired: false
    },
    {
      id: 4,
      title: 'Actualización de Regulaciones',
      description: 'Nueva normativa SIFEN publicada. Revisar cambios en los requisitos de facturación electrónica.',
      severity: 'medium',
      time: '2 horas',
      tenant: 'Todos',
      category: 'Regulaciones',
      actionRequired: false
    },
    {
      id: 5,
      title: 'Backup de Cumplimiento Completado',
      description: 'Respaldo automático de datos de cumplimiento ejecutado exitosamente. Todos los registros están seguros.',
      severity: 'low',
      time: '3 horas',
      tenant: 'Sistema',
      category: 'Backup',
      actionRequired: false
    }
  ];

  // Mock data for compliance table
  const complianceTableData = [
    {
      id: 1,
      tenantName: 'ACME Corporation',
      industry: 'Manufactura',
      complianceScore: 94,
      invoicesProcessed: 2847,
      invoicesPending: 12,
      certificateExpiry: 15,
      status: 'warning',
      lastAudit: '15/09/2025'
    },
    {
      id: 2,
      tenantName: 'Tech Solutions Ltd',
      industry: 'Tecnología',
      complianceScore: 98,
      invoicesProcessed: 1923,
      invoicesPending: 3,
      certificateExpiry: 87,
      status: 'compliant',
      lastAudit: '22/09/2025'
    },
    {
      id: 3,
      tenantName: 'Global Retail Inc',
      industry: 'Retail',
      complianceScore: 87,
      invoicesProcessed: 5634,
      invoicesPending: 28,
      certificateExpiry: 156,
      status: 'violation',
      lastAudit: '08/09/2025'
    },
    {
      id: 4,
      tenantName: 'Finance Pro SA',
      industry: 'Servicios Financieros',
      complianceScore: 96,
      invoicesProcessed: 3421,
      invoicesPending: 7,
      certificateExpiry: 203,
      status: 'compliant',
      lastAudit: '29/09/2025'
    },
    {
      id: 5,
      tenantName: 'Healthcare Plus',
      industry: 'Salud',
      complianceScore: 91,
      invoicesProcessed: 1876,
      invoicesPending: 15,
      certificateExpiry: 45,
      status: 'warning',
      lastAudit: '12/09/2025'
    }
  ];

  const tenantOptions = [
    { value: 'all', label: 'Todos los Tenants' },
    { value: 'acme-corp', label: 'ACME Corporation' },
    { value: 'tech-solutions', label: 'Tech Solutions Ltd' },
    { value: 'global-retail', label: 'Global Retail Inc' },
    { value: 'finance-pro', label: 'Finance Pro SA' },
    { value: 'healthcare-plus', label: 'Healthcare Plus' }
  ];

  const periodOptions = [
    { value: '7d', label: 'Últimos 7 días' },
    { value: '30d', label: 'Últimos 30 días' },
    { value: '90d', label: 'Últimos 90 días' },
    { value: '1y', label: 'Último año' }
  ];

  const regulationOptions = [
    { value: 'all', label: 'Todas las Regulaciones' },
    { value: 'sifen', label: 'SIFEN' },
    { value: 'tax', label: 'Impuestos' },
    { value: 'audit', label: 'Auditorías' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header 
        isCollapsed={sidebarCollapsed} 
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <main className={`pt-16 pb-20 lg:pb-8 transition-all duration-300 ${
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-70'
      }`}>
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Monitoreo de Cumplimiento</h1>
                <p className="text-muted-foreground mt-2">
                  Supervisión regulatoria SIFEN, auditorías y cumplimiento normativo
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Select
                  options={tenantOptions}
                  value={selectedTenant}
                  onChange={setSelectedTenant}
                  placeholder="Seleccionar tenant..."
                  className="w-full sm:w-48"
                />
                <Select
                  options={periodOptions}
                  value={selectedPeriod}
                  onChange={setSelectedPeriod}
                  placeholder="Período..."
                  className="w-full sm:w-40"
                />
                <Select
                  options={regulationOptions}
                  value={regulationType}
                  onChange={setRegulationType}
                  placeholder="Tipo..."
                  className="w-full sm:w-44"
                />
              </div>
            </div>
          </div>

          {/* Compliance Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-6 mb-8">
            {complianceMetrics?.map((metric, index) => (
              <ComplianceMetricsCard
                key={index}
                title={metric?.title}
                value={metric?.value}
                subtitle={metric?.subtitle}
                trend={metric?.trend}
                trendValue={metric?.trendValue}
                status={metric?.status}
                icon={metric?.icon}
              />
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            {/* Timeline Chart */}
            <div className="xl:col-span-2">
              <ComplianceTimelineChart data={timelineData} />
            </div>

            {/* Alerts Feed */}
            <div className="xl:col-span-1">
              <AlertsFeed alerts={alertsData} />
            </div>
          </div>

          {/* Secondary Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            {/* SIFEN Status Monitor */}
            <div className="xl:col-span-2">
              <SifenStatusMonitor />
            </div>

            {/* Quick Actions */}
            <div className="xl:col-span-1">
              <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
                <h3 className="text-lg font-semibold text-foreground mb-4">Acciones Rápidas</h3>
                <div className="space-y-3">
                  <Button variant="outline" fullWidth iconName="Download" iconPosition="left">
                    Generar Reporte de Cumplimiento
                  </Button>
                  <Button variant="outline" fullWidth iconName="FileCheck" iconPosition="left">
                    Ejecutar Auditoría Manual
                  </Button>
                  <Button variant="outline" fullWidth iconName="Shield" iconPosition="left">
                    Verificar Certificados
                  </Button>
                  <Button variant="outline" fullWidth iconName="AlertTriangle" iconPosition="left">
                    Revisar Violaciones
                  </Button>
                  <Button variant="outline" fullWidth iconName="Settings" iconPosition="left">
                    Configurar Alertas
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Table */}
          <ComplianceTable data={complianceTableData} />
        </div>
      </main>
    </div>
  );
};

export default ComplianceMonitoring;