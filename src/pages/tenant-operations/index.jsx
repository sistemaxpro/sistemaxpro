import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import KPICard from './components/KPICard';
import UsageHeatmap from './components/UsageHeatmap';
import AlertFeed from './components/AlertFeed';
import TenantDataGrid, { TENANT_OPERATIONS_DEFAULT } from './components/TenantDataGrid';
import GlobalControls from './components/GlobalControls';
import AddTenantModal from './components/AddTenantModal';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../hooks/useAuth';
import tenantService from '../../services/tenantService';

const TenantOperations = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [refreshConfig, setRefreshConfig] = useState({
    interval: 60000,
    isAuto: true
  });
  const [globalFilters, setGlobalFilters] = useState({
    search: '',
    module: 'all'
  });
  const [tenantRows, setTenantRows] = useState([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState('');
  const [isAddTenantOpen, setIsAddTenantOpen] = useState(false);
  const [creatingTenant, setCreatingTenant] = useState(false);
  const [createTenantError, setCreateTenantError] = useState('');
  const { user } = useAuth();

  // Mock KPI data
  const kpiData = [
    {
      title: 'Usuarios Activos',
      value: '2,847',
      subtitle: 'Últimas 24 horas',
      trend: 'up',
      trendValue: '+12%',
      status: 'success',
      icon: 'Users'
    },
    {
      title: 'Utilización de Módulos',
      value: '78.5%',
      subtitle: 'Promedio general',
      trend: 'up',
      trendValue: '+5.2%',
      status: 'success',
      icon: 'Activity'
    },
    {
      title: 'Tickets de Soporte',
      value: '23',
      subtitle: 'Pendientes de resolución',
      trend: 'down',
      trendValue: '-8%',
      status: 'warning',
      icon: 'HelpCircle'
    },
    {
      title: 'Tiempo de Actividad',
      value: '99.8%',
      subtitle: 'Últimos 30 días',
      trend: 'up',
      trendValue: '+0.1%',
      status: 'success',
      icon: 'Shield'
    }
  ];

  const mapOperationalStatus = (status) => {
    switch (status) {
      case 'suspended':
      case 'cancelled':
        return 'suspended';
      case 'trial':
        return 'warning';
      default:
        return 'active';
    }
  };

  const mapRiskLevel = (status) => {
    switch (status) {
      case 'suspended':
      case 'cancelled':
        return 'critical';
      case 'trial':
        return 'medium';
      default:
        return 'low';
    }
  };

  const buildTenantRow = (record, fallback) => {
    const fallbackData = fallback || {};
    return {
      id: record?.id || fallbackData.id,
      name: record?.name || fallbackData.name,
      email: record?.contact_email || record?.primary_email || fallbackData.email,
      status: mapOperationalStatus(record?.subscription_status),
      plan: record?.plan_type || fallbackData.plan,
      region: record?.region || fallbackData.region || 'Sin especificar',
      lastLogin:
        record?.last_activity || record?.updated_at || fallbackData.lastLogin || new Date().toISOString(),
      moduleAdoption: fallbackData.moduleAdoption ?? 50,
      healthScore: fallbackData.healthScore ?? 75,
      riskLevel: mapRiskLevel(record?.subscription_status),
      monthlyRevenue:
        record?.tenant_subscriptions?.[0]?.monthly_price ?? fallbackData.monthlyRevenue ?? 0,
      supportTickets: fallbackData.supportTickets ?? 0,
      users: record?.tenant_users?.count ?? fallbackData.users ?? 0,
      avatar: fallbackData.avatar,
      avatarAlt:
        fallbackData.avatarAlt || `Representación visual para ${record?.name || fallbackData.name}`,
    };
  };

  const fetchTenantRows = useCallback(async () => {
    setTableLoading(true);
    setTableError('');

    try {
      const records = await tenantService.getUserTenants({ includeInactive: true });
      if (records && records.length > 0) {
        const mapped = records.map((record, index) =>
          buildTenantRow(record, TENANT_OPERATIONS_DEFAULT[index % TENANT_OPERATIONS_DEFAULT.length])
        );
        setTenantRows(mapped);
      } else {
        setTenantRows([]);
      }
    } catch (error) {
      setTableError(error?.message || 'No se pudieron cargar las métricas de tenants.');
      setTenantRows([]);
    } finally {
      setTableLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenantRows();
  }, [fetchTenantRows]);

  useEffect(() => {
    let intervalId;

    if (refreshConfig?.isAuto && refreshConfig?.interval) {
      intervalId = setInterval(() => {
        fetchTenantRows();
      }, refreshConfig?.interval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [refreshConfig, fetchTenantRows]);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleRefreshChange = (config) => {
    if (config?.manual) {
      fetchTenantRows();
      return;
    }
    
    setRefreshConfig(prev => ({
      ...prev,
      ...config
    }));
  };

  const handleFiltersChange = (newFilters) => {
    setGlobalFilters((prev) => ({
      ...prev,
      ...newFilters
    }));
  };

  const handleExport = () => {
    console.log('Exporting tenant operations data...');
    // Implement export functionality
  };

  const handleAddTenant = () => {
    setCreateTenantError('');
    setIsAddTenantOpen(true);
  };

  const handleCreateTenant = async (formData) => {
    if (!user?.id) {
      setCreateTenantError('Debes iniciar sesión para registrar una empresa.');
      return;
    }

    setCreatingTenant(true);
    setCreateTenantError('');

    try {
      const { data, error } = await supabase
        ?.from('companies')
        ?.insert({
          name: formData?.name,
          razon_social: formData?.razonSocial,
          ruc: formData?.ruc,
          owner_id: user?.id,
          created_at: new Date()?.toISOString()
        })
        ?.select()
        ?.single();

      if (error) throw error;

      await supabase
        ?.from('tenant_memberships')
        ?.insert({
          company_id: data?.id,
          user_id: user?.id,
          role: 'owner',
          is_active: true,
          joined_at: new Date()?.toISOString()
        });

      setIsAddTenantOpen(false);
      console.log('Empresa registrada con éxito', data);
      fetchTenantRows();
    } catch (error) {
      setCreateTenantError(error?.message || 'No se pudo registrar la empresa.');
    } finally {
      setCreatingTenant(false);
    }
  };

  const handleKPIClick = (kpiTitle) => {
    console.log(`KPI clicked: ${kpiTitle}`);
    // Navigate to detailed view or show modal
  };

  const handleHeatmapCellClick = (cellData) => {
    console.log('Heatmap cell clicked:', cellData);
    // Show detailed analytics for the selected time period
  };

  const handleAlertAction = (alertId, action) => {
    console.log(`Alert action: ${action} for alert ${alertId}`);
    // Implement alert action handling
  };

  const handleTenantAction = (tenantId, action, tenant) => {
    console.log(`Tenant action: ${action} for tenant ${tenantId}`, tenant);
    // Implement tenant management actions
  };

  return (
    <>
      <Helmet>
        <title>Operaciones de Tenants - SaaS Analytics Hub</title>
        <meta name="description" content="Dashboard de operaciones para monitoreo en tiempo real de tenants, patrones de uso y rendimiento operacional" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header 
          isCollapsed={sidebarCollapsed} 
          onToggleSidebar={handleSidebarToggle} 
        />
        
        <Sidebar 
          isCollapsed={sidebarCollapsed} 
          onToggle={handleSidebarToggle} 
        />

        <main className={`pt-16 pb-20 lg:pb-8 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-70'
        }`}>
          <div className="p-6 max-w-[1920px] mx-auto">
            {/* Page Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Operaciones de Tenants
              </h1>
              <p className="text-muted-foreground">
                Monitoreo en tiempo real de salud de tenants, patrones de uso y rendimiento operacional
              </p>
            </div>

            {/* Global Controls */}
            <GlobalControls
              onRefreshChange={handleRefreshChange}
              onFiltersChange={handleFiltersChange}
              onExport={handleExport}
              onAddTenant={handleAddTenant}
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {kpiData?.map((kpi, index) => (
                <KPICard
                  key={index}
                  {...kpi}
                  onClick={() => handleKPIClick(kpi?.title)}
                />
              ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
              {/* Usage Heatmap - 8 columns on desktop */}
              <div className="xl:col-span-8">
                <UsageHeatmap onCellClick={handleHeatmapCellClick} />
              </div>

              {/* Alert Feed - 4 columns on desktop */}
              <div className="xl:col-span-4">
                <AlertFeed onAlertAction={handleAlertAction} />
              </div>
            </div>

            {/* Tenant Data Grid */}
            <TenantDataGrid
              tenants={tenantRows}
              loading={tableLoading}
              externalSearchTerm={globalFilters.search}
              onTenantAction={handleTenantAction}
            />
            {tableError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {tableError}
              </div>
            )}
          </div>
        </main>
      </div>
      <AddTenantModal
        isOpen={isAddTenantOpen}
        onClose={() => setIsAddTenantOpen(false)}
        onSubmit={handleCreateTenant}
        submitting={creatingTenant}
        errorMessage={createTenantError}
      />
    </>
  );
};

export default TenantOperations;
