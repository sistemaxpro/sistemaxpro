import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import MetricCard from './components/MetricCard';
import RevenueChart from './components/RevenueChart';
import TenantHealthChart from './components/TenantHealthChart';
import AtRiskTenants from './components/AtRiskTenants';
import GeographicMap from './components/GeographicMap';
import FilterControls from './components/FilterControls';

const ExecutiveOverview = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dateRange, setDateRange] = useState('30d');
  const [currency, setCurrency] = useState('PYG');
  const [comparisonMode, setComparisonMode] = useState(false);

  // Mock data for executive metrics
  const executiveMetrics = [
  {
    title: "Ingresos Totales",
    value: "2.847.500.000",
    change: "+12.5%",
    changeType: "positive",
    icon: "DollarSign",
    currency: "₲"
  },
  {
    title: "Inquilinos Activos",
    value: "1,247",
    change: "+8.3%",
    changeType: "positive",
    icon: "Users"
  },
  {
    title: "Tasa de Churn",
    value: "2.1%",
    change: "-0.4%",
    changeType: "positive",
    icon: "TrendingDown"
  },
  {
    title: "ARPU Promedio",
    value: "2.284.500",
    change: "+5.7%",
    changeType: "positive",
    icon: "Target",
    currency: "₲"
  },
  {
    title: "Adopción de Módulos",
    value: "87.3%",
    change: "+3.2%",
    changeType: "positive",
    icon: "Package"
  },
  {
    title: "Puntuación de Cumplimiento",
    value: "94.8%",
    change: "+1.1%",
    changeType: "positive",
    icon: "Shield"
  }];


  // Mock data for revenue chart
  const revenueData = [
  { month: 'Ene', revenue: 2100000000, tenants: 1150 },
  { month: 'Feb', revenue: 2250000000, tenants: 1180 },
  { month: 'Mar', revenue: 2380000000, tenants: 1205 },
  { month: 'Abr', revenue: 2420000000, tenants: 1220 },
  { month: 'May', revenue: 2580000000, tenants: 1235 },
  { month: 'Jun', revenue: 2650000000, tenants: 1247 },
  { month: 'Jul', revenue: 2720000000, tenants: 1260 },
  { month: 'Ago', revenue: 2780000000, tenants: 1275 },
  { month: 'Sep', revenue: 2820000000, tenants: 1285 },
  { month: 'Oct', revenue: 2847500000, tenants: 1295 }];


  // Mock data for tenant health
  const tenantHealthData = [
  { name: 'Excelente', value: 756, total: 1247 },
  { name: 'Bueno', value: 312, total: 1247 },
  { name: 'Regular', value: 124, total: 1247 },
  { name: 'En Riesgo', value: 55, total: 1247 }];


  // Mock data for at-risk tenants
  const atRiskTenantsData = [
  {
    id: 1,
    name: "Comercial San Lorenzo S.A.",
    logo: "https://images.unsplash.com/photo-1698311427676-9495b8dc7244",
    logoAlt: "Modern office building with glass facade representing commercial company",
    riskLevel: "high",
    lastPayment: "15/09/2024",
    usagePercent: 23,
    activeUsers: 12,
    subscriptionEnd: "30/10/2024"
  },
  {
    id: 2,
    name: "Distribuidora Central Ltda.",
    logo: "https://images.unsplash.com/photo-1636076874950-65092ba8f500",
    logoAlt: "Industrial warehouse with distribution trucks representing logistics company",
    riskLevel: "high",
    lastPayment: "22/09/2024",
    usagePercent: 31,
    activeUsers: 8,
    subscriptionEnd: "05/11/2024"
  },
  {
    id: 3,
    name: "Servicios Profesionales Asunción",
    logo: "https://images.unsplash.com/photo-1556761175-4b46a572b786",
    logoAlt: "Professional office space with modern furniture representing consulting services",
    riskLevel: "medium",
    lastPayment: "28/09/2024",
    usagePercent: 45,
    activeUsers: 15,
    subscriptionEnd: "12/11/2024"
  },
  {
    id: 4,
    name: "Tecnología e Innovación S.R.L.",
    logo: "https://images.unsplash.com/photo-1710905281898-990953229065",
    logoAlt: "Modern tech office with computers and innovative workspace design",
    riskLevel: "medium",
    lastPayment: "02/10/2024",
    usagePercent: 52,
    activeUsers: 22,
    subscriptionEnd: "18/11/2024"
  },
  {
    id: 5,
    name: "Agropecuaria del Este",
    logo: "https://images.unsplash.com/photo-1623622799182-32cfab7449a1",
    logoAlt: "Agricultural field with farming equipment representing agribusiness company",
    riskLevel: "low",
    lastPayment: "05/10/2024",
    usagePercent: 67,
    activeUsers: 18,
    subscriptionEnd: "25/11/2024"
  }];


  // Mock data for geographic regions
  const geographicData = [
  {
    id: 1,
    name: "Asunción",
    revenue: 1250000000,
    tenants: 485,
    performance: 92,
    growth: 15.2,
    marketPenetration: 34.5,
    avgARPU: 2580000,
    churnRate: 1.8
  },
  {
    id: 2,
    name: "Ciudad del Este",
    revenue: 680000000,
    tenants: 278,
    performance: 78,
    growth: 8.7,
    marketPenetration: 28.1,
    avgARPU: 2446000,
    churnRate: 2.4
  },
  {
    id: 3,
    name: "Encarnación",
    revenue: 420000000,
    tenants: 195,
    performance: 65,
    growth: 5.3,
    marketPenetration: 22.8,
    avgARPU: 2154000,
    churnRate: 3.1
  },
  {
    id: 4,
    name: "Pedro Juan Caballero",
    revenue: 285000000,
    tenants: 142,
    performance: 58,
    growth: 2.1,
    marketPenetration: 18.4,
    avgARPU: 2007000,
    churnRate: 3.8
  },
  {
    id: 5,
    name: "Coronel Oviedo",
    revenue: 212500000,
    tenants: 147,
    performance: 45,
    growth: -1.2,
    marketPenetration: 15.2,
    avgARPU: 1445000,
    churnRate: 4.5
  }];


  const handleMetricClick = (metric) => {
    console.log('Metric clicked:', metric);
    // Navigate to detailed view or show drill-down
  };

  const handleExport = () => {
    console.log('Exporting executive report...');
    // Implement export functionality
  };

  const handleDateRangeChange = (newRange) => {
    setDateRange(newRange);
    // Refresh data based on new date range
  };

  const handleCurrencyChange = (newCurrency) => {
    setCurrency(newCurrency);
    // Convert all monetary values to new currency
  };

  const toggleComparisonMode = () => {
    setComparisonMode(!comparisonMode);
  };

  useEffect(() => {
    // Simulate data refresh every 15 minutes
    const interval = setInterval(() => {
      console.log('Refreshing executive dashboard data...');
      // Implement data refresh logic
    }, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Helmet>
        <title>Resumen Ejecutivo - SaaS Analytics Hub</title>
        <meta name="description" content="Panel de control ejecutivo con métricas clave de rendimiento, análisis de inquilinos y insights estratégicos para la plataforma SaaS." />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header
          isCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />

        
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />


        <main className={`pt-16 pb-20 lg:pb-8 transition-all duration-300 ${
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-70'}`
        }>
          <div className="p-6 space-y-6">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Resumen Ejecutivo</h1>
                <p className="text-muted-foreground mt-1">
                  Métricas estratégicas y análisis de rendimiento de la plataforma SaaS
                </p>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span>Última actualización:</span>
                <span className="font-medium">25/10/2024 21:27</span>
                <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
              </div>
            </div>

            {/* Filter Controls */}
            <FilterControls
              dateRange={dateRange}
              onDateRangeChange={handleDateRangeChange}
              currency={currency}
              onCurrencyChange={handleCurrencyChange}
              comparisonMode={comparisonMode}
              onComparisonToggle={toggleComparisonMode}
              onExport={handleExport} />


            {/* Executive Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              {executiveMetrics?.map((metric, index) =>
              <MetricCard
                key={index}
                title={metric?.title}
                value={metric?.value}
                change={metric?.change}
                changeType={metric?.changeType}
                icon={metric?.icon}
                currency={metric?.currency}
                onClick={() => handleMetricClick(metric)}
                className="col-span-1" />

              )}
            </div>

            {/* Main Analytics Section */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Revenue Chart - Takes 2 columns on xl screens */}
              <div className="xl:col-span-2">
                <RevenueChart data={revenueData} />
              </div>

              {/* Tenant Health Chart - Takes 1 column on xl screens */}
              <div className="xl:col-span-1">
                <TenantHealthChart data={tenantHealthData} />
              </div>
            </div>

            {/* Secondary Analytics Section */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Geographic Map - Takes 2 columns on xl screens */}
              <div className="xl:col-span-2">
                <GeographicMap regions={geographicData} />
              </div>

              {/* At Risk Tenants - Takes 1 column on xl screens */}
              <div className="xl:col-span-1">
                <AtRiskTenants tenants={atRiskTenantsData} />
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Acciones Rápidas</h3>
                  <p className="text-sm text-muted-foreground">Navegación directa a secciones clave del sistema</p>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium">
                    Gestión de Inquilinos
                  </button>
                  <button className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors text-sm font-medium">
                    Análisis Financiero
                  </button>
                  <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors text-sm font-medium">
                    Monitoreo de Cumplimiento
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>);

};

export default ExecutiveOverview;