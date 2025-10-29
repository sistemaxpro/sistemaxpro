import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import ModuleKPICard from './components/ModuleKPICard';
import ModuleBubbleChart from './components/ModuleBubbleChart';
import ModuleRankingPanel from './components/ModuleRankingPanel';
import UsageHeatmap from './components/UsageHeatmap';
import FilterControls from './components/FilterControls';
import Icon from '../../components/AppIcon';

const ModulePerformance = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState({
    category: 'all',
    segment: 'all',
    timeRange: '30d'
  });
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock KPI data
  const kpiData = [
    {
      title: "Módulos Activos",
      value: "47",
      change: 8.2,
      trend: "up",
      icon: "Package",
      color: "primary"
    },
    {
      title: "Tasa de Adopción",
      value: "73.5%",
      change: 5.1,
      trend: "up",
      icon: "TrendingUp",
      color: "success"
    },
    {
      title: "Puntuación de Engagement",
      value: "8.4/10",
      change: -2.3,
      trend: "down",
      icon: "Heart",
      color: "warning"
    },
    {
      title: "Ingresos por Módulo",
      value: "₲2.8M",
      change: 12.7,
      trend: "up",
      icon: "DollarSign",
      color: "accent"
    }
  ];

  // Mock bubble chart data
  const bubbleData = [
    {
      id: 1,
      name: "Facturación Electrónica SIFEN",
      usage: 89,
      revenue: 4500000,
      users: 1250,
      maturity: "Alta"
    },
    {
      id: 2,
      name: "WhatsApp Business API",
      usage: 76,
      revenue: 3200000,
      users: 980,
      maturity: "Alta"
    },
    {
      id: 3,
      name: "Analytics Dashboard",
      usage: 65,
      revenue: 2800000,
      users: 850,
      maturity: "Media"
    },
    {
      id: 4,
      name: "Gestión de Inventario",
      usage: 58,
      revenue: 2100000,
      users: 720,
      maturity: "Media"
    },
    {
      id: 5,
      name: "CRM Integrado",
      usage: 45,
      revenue: 1800000,
      users: 650,
      maturity: "Media"
    },
    {
      id: 6,
      name: "Reportes Financieros",
      usage: 42,
      revenue: 1500000,
      users: 580,
      maturity: "Baja"
    },
    {
      id: 7,
      name: "Gestión de Usuarios",
      usage: 38,
      revenue: 1200000,
      users: 520,
      maturity: "Baja"
    },
    {
      id: 8,
      name: "API de Pagos",
      usage: 35,
      revenue: 950000,
      users: 480,
      maturity: "Baja"
    }
  ];

  // Mock ranking data
  const rankingData = [
    {
      id: 1,
      name: "Facturación SIFEN",
      adoption: 89,
      growth: 12.5,
      users: 1250
    },
    {
      id: 2,
      name: "WhatsApp API",
      adoption: 76,
      growth: 8.3,
      users: 980
    },
    {
      id: 3,
      name: "Analytics Dashboard",
      adoption: 65,
      growth: 15.2,
      users: 850
    },
    {
      id: 4,
      name: "Gestión Inventario",
      adoption: 58,
      growth: -3.1,
      users: 720
    },
    {
      id: 5,
      name: "CRM Integrado",
      adoption: 45,
      growth: 6.7,
      users: 650
    },
    {
      id: 6,
      name: "Reportes Financieros",
      adoption: 42,
      growth: -1.8,
      users: 580
    },
    {
      id: 7,
      name: "Gestión Usuarios",
      adoption: 38,
      growth: 4.2,
      users: 520
    },
    {
      id: 8,
      name: "API Pagos",
      adoption: 35,
      growth: 9.1,
      users: 480
    }
  ];

  // Mock heatmap data
  const heatmapData = [
    // Monday
    { day: 0, hour: 8, value: 45 }, { day: 0, hour: 9, value: 78 }, { day: 0, hour: 10, value: 85 },
    { day: 0, hour: 11, value: 92 }, { day: 0, hour: 14, value: 88 }, { day: 0, hour: 15, value: 75 },
    { day: 0, hour: 16, value: 65 }, { day: 0, hour: 17, value: 45 },
    // Tuesday
    { day: 1, hour: 8, value: 52 }, { day: 1, hour: 9, value: 82 }, { day: 1, hour: 10, value: 89 },
    { day: 1, hour: 11, value: 95 }, { day: 1, hour: 14, value: 91 }, { day: 1, hour: 15, value: 78 },
    { day: 1, hour: 16, value: 68 }, { day: 1, hour: 17, value: 48 },
    // Wednesday
    { day: 2, hour: 8, value: 48 }, { day: 2, hour: 9, value: 75 }, { day: 2, hour: 10, value: 88 },
    { day: 2, hour: 11, value: 94 }, { day: 2, hour: 14, value: 87 }, { day: 2, hour: 15, value: 72 },
    { day: 2, hour: 16, value: 62 }, { day: 2, hour: 17, value: 42 },
    // Thursday
    { day: 3, hour: 8, value: 55 }, { day: 3, hour: 9, value: 85 }, { day: 3, hour: 10, value: 92 },
    { day: 3, hour: 11, value: 98 }, { day: 3, hour: 14, value: 94 }, { day: 3, hour: 15, value: 82 },
    { day: 3, hour: 16, value: 72 }, { day: 3, hour: 17, value: 52 },
    // Friday
    { day: 4, hour: 8, value: 58 }, { day: 4, hour: 9, value: 88 }, { day: 4, hour: 10, value: 95 },
    { day: 4, hour: 11, value: 96 }, { day: 4, hour: 14, value: 89 }, { day: 4, hour: 15, value: 75 },
    { day: 4, hour: 16, value: 58 }, { day: 4, hour: 17, value: 38 },
    // Saturday
    { day: 5, hour: 10, value: 25 }, { day: 5, hour: 11, value: 35 }, { day: 5, hour: 14, value: 28 },
    { day: 5, hour: 15, value: 22 },
    // Sunday
    { day: 6, hour: 11, value: 15 }, { day: 6, hour: 14, value: 18 }, { day: 6, hour: 15, value: 12 }
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleExport = () => {
    console.log('Exportando datos de rendimiento de módulos...');
    // Simulate export functionality
  };

  const handleRefresh = () => {
    setLastUpdated(new Date());
    console.log('Actualizando datos...');
  };

  const handleModuleClick = (moduleData) => {
    console.log('Módulo seleccionado:', moduleData);
    // Navigate to detailed module analysis
  };

  const handleHeatmapCellClick = (cellData) => {
    console.log('Celda de heatmap seleccionada:', cellData);
    // Show detailed usage data for specific time slot
  };

  useEffect(() => {
    // Simulate real-time updates every 30 minutes
    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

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
      <main className={`transition-all duration-300 ease-out pt-16 pb-20 lg:pb-6 ${
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-70'
      }`}>
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Rendimiento de Módulos
                </h1>
                <p className="text-muted-foreground">
                  Análisis detallado de adopción, uso y ROI de módulos del ecosistema SaaS
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">
                  Última actualización: {lastUpdated?.toLocaleTimeString('es-PY')}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-xs text-success">Datos en tiempo real</span>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Controls */}
          <FilterControls
            filters={filters}
            onFilterChange={handleFilterChange}
            onExport={handleExport}
            onRefresh={handleRefresh}
          />

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {kpiData?.map((kpi, index) => (
              <ModuleKPICard
                key={index}
                title={kpi?.title}
                value={kpi?.value}
                change={kpi?.change}
                trend={kpi?.trend}
                icon={kpi?.icon}
                color={kpi?.color}
              />
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            {/* Bubble Chart */}
            <div className="lg:col-span-9">
              <ModuleBubbleChart
                data={bubbleData}
                onModuleClick={handleModuleClick}
              />
            </div>

            {/* Ranking Panel */}
            <div className="lg:col-span-3">
              <ModuleRankingPanel modules={rankingData} />
            </div>
          </div>

          {/* Usage Heatmap */}
          <div className="mb-8">
            <UsageHeatmap
              data={heatmapData}
              onCellClick={handleHeatmapCellClick}
            />
          </div>

          {/* Additional Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Module Adoption Trends */}
            <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Tendencias de Adopción</h3>
                  <p className="text-sm text-muted-foreground">Últimos 6 meses</p>
                </div>
                <Icon name="TrendingUp" size={20} className="text-success" />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <div className="font-medium text-foreground">Crecimiento promedio</div>
                    <div className="text-sm text-muted-foreground">Todos los módulos</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-success">+7.2%</div>
                    <div className="text-xs text-muted-foreground">vs período anterior</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <div className="font-medium text-foreground">Módulos en crecimiento</div>
                    <div className="text-sm text-muted-foreground">Con adopción positiva</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-foreground">34/47</div>
                    <div className="text-xs text-muted-foreground">72% del total</div>
                  </div>
                </div>
              </div>
            </div>

            {/* ROI Analysis */}
            <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Análisis de ROI</h3>
                  <p className="text-sm text-muted-foreground">Retorno de inversión por categoría</p>
                </div>
                <Icon name="DollarSign" size={20} className="text-accent" />
              </div>
              
              <div className="space-y-3">
                {[
                  { category: 'Facturación', roi: 340, color: 'bg-success' },
                  { category: 'Comunicación', roi: 285, color: 'bg-primary' },
                  { category: 'Analytics', roi: 220, color: 'bg-accent' },
                  { category: 'Cumplimiento', roi: 180, color: 'bg-warning' },
                  { category: 'Integraciones', roi: 145, color: 'bg-secondary' }
                ]?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${item?.color}`}></div>
                      <span className="text-sm text-foreground">{item?.category}</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">{item?.roi}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ModulePerformance;