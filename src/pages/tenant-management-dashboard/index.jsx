import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BuildingOffice2Icon } from '@heroicons/react/24/outline';
import Button from '../../components/ui/Button';
import TenantKPICards from './components/TenantKPICards';
import TenantTable from './components/TenantTable';
import TenantForm from './components/TenantForm';
import TenantFilters from './components/TenantFilters';
import tenantService from '../../services/tenantService';

const MOCK_TENANTS = [
  {
    id: 'tenant-001',
    name: 'ACME Logistics',
    razon_social: 'ACME Logistics S.A.',
    ruc: '80045678-9',
    plan_type: 'professional',
    subscription_status: 'active',
    tenant_users: { count: 42 },
    tenant_subscriptions: [
      {
        monthly_price: 129,
        end_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    usage: {
      storage_gb: 38,
      api_calls: 6400,
      active_modules: ['sifen', 'analytics', 'crm'],
    },
    last_activity: '2024-02-12T09:30:00Z',
  },
  {
    id: 'tenant-002',
    name: 'Salud Integral',
    razon_social: 'Clínica Salud Integral S.A.',
    ruc: '90123456-7',
    plan_type: 'enterprise',
    subscription_status: 'trial',
    tenant_users: { count: 85 },
    tenant_subscriptions: [
      {
        monthly_price: 299,
        end_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    usage: {
      storage_gb: 92,
      api_calls: 12450,
      active_modules: ['sifen', 'analytics', 'api'],
    },
    last_activity: '2024-02-12T12:45:00Z',
  },
  {
    id: 'tenant-003',
    name: 'FinanzasYA',
    razon_social: 'FinanzasYA S.R.L.',
    ruc: '80111222-0',
    plan_type: 'starter',
    subscription_status: 'suspended',
    tenant_users: { count: 12 },
    tenant_subscriptions: [
      {
        monthly_price: 49,
        end_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    usage: {
      storage_gb: 5,
      api_calls: 800,
      active_modules: ['crm'],
    },
    last_activity: '2024-02-05T08:15:00Z',
  },
  {
    id: 'tenant-004',
    name: 'Retail360',
    razon_social: 'Retail360 Comercial S.A.',
    ruc: '80321098-5',
    plan_type: 'enterprise',
    subscription_status: 'active',
    tenant_users: { count: 210 },
    tenant_subscriptions: [
      {
        monthly_price: 389,
        end_date: new Date(Date.now() + 320 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    usage: {
      storage_gb: 180,
      api_calls: 20210,
      active_modules: ['sifen', 'analytics', 'crm', 'inventory'],
    },
    last_activity: '2024-02-12T10:05:00Z',
  },
];

const PLAN_FILTERS = [
  { value: 'all', label: 'Todos los planes' },
  { value: 'starter', label: 'Inicial' },
  { value: 'professional', label: 'Profesional' },
  { value: 'enterprise', label: 'Empresarial' },
  { value: 'custom', label: 'Personalizado' },
];

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'active', label: 'Activos' },
  { value: 'trial', label: 'En prueba' },
  { value: 'suspended', label: 'Suspendidos' },
  { value: 'cancelled', label: 'Cancelados' },
];

const mapTenantRecord = (record, fallback = {}) => {
  const usage = record?.usage || {};
  const fallbackUsage = fallback?.usage || {};

  return {
    id: record?.id ?? fallback?.id,
    name: record?.name ?? fallback?.name,
    razon_social: record?.razon_social ?? fallback?.razon_social,
    ruc: record?.ruc ?? fallback?.ruc,
    plan_type: record?.plan_type ?? fallback?.plan_type ?? 'starter',
    subscription_status: record?.subscription_status ?? fallback?.subscription_status ?? 'trial',
    max_users: record?.max_users ?? fallback?.max_users ?? 5,
    storage_limit_gb: record?.storage_limit_gb ?? fallback?.storage_limit_gb ?? 10,
    api_rate_limit: record?.api_rate_limit ?? fallback?.api_rate_limit ?? 1000,
    custom_domain: record?.custom_domain ?? fallback?.custom_domain ?? null,
    tenant_users: {
      count:
        record?.tenant_users?.count ??
        record?.tenant_users_count ??
        fallback?.tenant_users?.count ??
        fallback?.max_users ??
        0,
    },
    tenant_subscriptions: record?.tenant_subscriptions ?? fallback?.tenant_subscriptions ?? [],
    usage: {
      storage_gb: usage?.storage_gb ?? record?.storage_used_gb ?? fallbackUsage?.storage_gb ?? 0,
      api_calls: usage?.api_calls ?? record?.api_calls_today ?? fallbackUsage?.api_calls ?? 0,
      active_modules: usage?.active_modules ?? fallbackUsage?.active_modules ?? [],
    },
    created_at: record?.created_at ?? fallback?.created_at ?? new Date().toISOString(),
    updated_at: record?.updated_at ?? fallback?.updated_at ?? new Date().toISOString(),
    last_activity:
      record?.last_activity ??
      record?.updated_at ??
      fallback?.last_activity ??
      new Date().toISOString(),
  };
};

const TenantManagementDashboard = () => {
  const [tenants, setTenants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPlanFilter('all');
  };

  const fetchTenants = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);

      try {
        const records = await tenantService.getUserTenants({ includeInactive: true });
        if (records && records.length > 0) {
          const normalized = records.map((record, index) =>
            mapTenantRecord(record, MOCK_TENANTS[index] || {})
          );
          setTenants(normalized);
        } else {
          setTenants(MOCK_TENANTS);
        }
      } catch (error) {
        setLoadError(error?.message || 'No se pudo obtener la lista de tenants.');
        setTenants((prevTenants) => (prevTenants?.length ? prevTenants : MOCK_TENANTS));
      } finally {
        if (silent) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const handleRefreshTenants = () => fetchTenants({ silent: true });

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch = searchTerm
        ? [tenant.name, tenant.ruc, tenant.razon_social]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(searchTerm.toLowerCase()))
        : true;

      const matchesStatus = statusFilter === 'all' || tenant.subscription_status === statusFilter;
      const matchesPlan = planFilter === 'all' || tenant.plan_type === planFilter;

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchTerm, statusFilter, planFilter]);

  const stats = useMemo(() => {
    const totalRevenue = tenants.reduce((sum, tenant) => {
      const price = tenant.tenant_subscriptions?.[0]?.monthly_price || 0;
      return sum + price;
    }, 0);

    return {
      totalTenants: tenants.length,
      activeTenants: tenants.filter((t) => t.subscription_status === 'active').length,
      trialTenants: tenants.filter((t) => t.subscription_status === 'trial').length,
      suspendedTenants: tenants.filter((t) => t.subscription_status === 'suspended').length,
      totalRevenue,
      totalUsers: tenants.reduce((sum, tenant) => sum + (tenant.tenant_users?.count || 0), 0),
    };
  }, [tenants]);

  const handleStatusUpdate = (tenantId, newStatus) => {
    setTenants((prev) =>
      prev.map((tenant) =>
        tenant.id === tenantId
          ? {
              ...tenant,
              subscription_status: newStatus,
              tenant_subscriptions: tenant.tenant_subscriptions?.map((sub) => ({
                ...sub,
                status: newStatus,
              })),
            }
          : tenant
      )
    );
  };

  const handleCreateTenant = async (payload) => {
    const fallbackTenant = {
      id: `tenant-${String(tenants.length + 1).padStart(3, '0')}`,
      name: payload.name,
      razon_social: payload.razon_social,
      ruc: payload.ruc,
      plan_type: payload.plan_type,
      subscription_status: 'trial',
      max_users: payload.max_users,
      storage_limit_gb: payload.storage_limit_gb,
      api_rate_limit: payload.api_rate_limit,
      custom_domain: payload.custom_domain,
      tenant_users: { count: payload.max_users || 1 },
      tenant_subscriptions: [
        {
          monthly_price: payload.plan_type === 'starter' ? 49 : payload.plan_type === 'professional' ? 129 : 299,
          end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      usage: {
        storage_gb: 0,
        api_calls: 0,
        active_modules: [],
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
    };

    try {
      const createdTenant = await tenantService.createTenant(payload);
      const normalizedTenant = mapTenantRecord(createdTenant, fallbackTenant);
      setTenants((prev) => [normalizedTenant, ...prev]);
      await fetchTenants({ silent: true });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('Falling back to mock tenant creation', error);
      setTenants((prev) => [fallbackTenant, ...prev]);
      await fetchTenants({ silent: true });
    }

    setShowCreateForm(false);
    return true;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
              <BuildingOffice2Icon className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Panel de Tenants</h1>
              <p className="text-sm text-gray-600">
                Gobierno centralizado de tenants, suscripciones, usuarios y salud operativa.
              </p>
            </div>
          </div>
          <Button iconName="Plus" iconPosition="left" onClick={() => setShowCreateForm(true)}>
            Crear nuevo tenant
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <section>
          <TenantFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            planFilter={planFilter}
            onPlanChange={setPlanFilter}
            statusOptions={STATUS_FILTERS}
            planOptions={PLAN_FILTERS}
            onClearFilters={handleClearFilters}
          />
        </section>

        <section>
          <TenantKPICards stats={stats} />
        </section>

        <section>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Resumen de tenants</h2>
                <p className="text-xs text-gray-500">
                  {isLoading
                    ? 'Cargando información...'
                    : `${filteredTenants.length} resultados${isRefreshing ? ' • Actualizando…' : ''}`}
                </p>
              </div>
              <Button
                variant="ghost"
                iconName="ArrowPath"
                onClick={handleRefreshTenants}
                disabled={isRefreshing || isLoading}
              >
                {isRefreshing ? 'Actualizando...' : 'Volver a cargar'}
              </Button>
            </div>
            {loadError && (
              <div className="px-6 py-3 bg-red-50 border-y border-red-100 text-sm text-red-600 flex items-center justify-between">
                <span>{loadError}</span>
                <Button variant="ghost" size="sm" iconName="ArrowPath" onClick={handleRefreshTenants}>
                  Reintentar
                </Button>
              </div>
            )}
            <div className="p-6">
              {isLoading ? (
                <div className="py-10 text-center text-sm text-gray-500">
                  Preparando el panel de tenants...
                </div>
              ) : (
                <TenantTable tenants={filteredTenants} onStatusUpdate={handleStatusUpdate} />
              )}
            </div>
          </div>
        </section>
      </main>

      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl bg-white rounded-2xl border shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Registrar un nuevo tenant</h3>
                <p className="text-sm text-gray-500">
                  Completa los datos comerciales y de suscripción para activarlo en la plataforma.
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateForm(false)}>
                ✕
              </Button>
            </div>
            <div className="max-h-[80vh] overflow-y-auto p-6">
              <TenantForm onSave={handleCreateTenant} onCancel={() => setShowCreateForm(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantManagementDashboard;
