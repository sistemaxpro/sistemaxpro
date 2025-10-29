import React, { useState, useMemo, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const DEFAULT_TENANTS = [
  {
    id: 1,
    name: 'ACME Corporation',
    email: 'admin@acme-corp.com',
    status: 'active',
    plan: 'enterprise',
    region: 'Paraguay',
    lastLogin: new Date(Date.now() - 3600000),
    moduleAdoption: 85,
    healthScore: 92,
    riskLevel: 'low',
    monthlyRevenue: 2450,
    supportTickets: 2,
    users: 45,
    avatar: 'https://images.unsplash.com/photo-1701383287245-5c4096b68564',
    avatarAlt:
      'Edificio corporativo moderno con fachada de vidrio que representa la sede de ACME Corporation'
  },
  {
    id: 2,
    name: 'Tech Solutions Ltd',
    email: 'contact@techsolutions.com',
    status: 'active',
    plan: 'professional',
    region: 'Brasil',
    lastLogin: new Date(Date.now() - 7200000),
    moduleAdoption: 72,
    healthScore: 78,
    riskLevel: 'medium',
    monthlyRevenue: 1200,
    supportTickets: 5,
    users: 28,
    avatar: 'https://images.unsplash.com/photo-1710905281898-990953229065',
    avatarAlt:
      'Oficina tecnológica moderna con computadoras y monitores mostrando el espacio de trabajo de Tech Solutions'
  },
  {
    id: 3,
    name: 'Global Retail Inc',
    email: 'ops@globalretail.com',
    status: 'warning',
    plan: 'enterprise',
    region: 'Argentina',
    lastLogin: new Date(Date.now() - 86400000),
    moduleAdoption: 45,
    healthScore: 65,
    riskLevel: 'high',
    monthlyRevenue: 3200,
    supportTickets: 8,
    users: 67,
    avatar: 'https://images.unsplash.com/photo-1711864768464-98c979cb920c',
    avatarAlt:
      'Interior de tienda minorista con estanterías y zona de compras representando las operaciones de Global Retail'
  },
  {
    id: 4,
    name: 'Finance Pro SA',
    email: 'admin@financepro.com.py',
    status: 'active',
    plan: 'professional',
    region: 'Paraguay',
    lastLogin: new Date(Date.now() - 1800000),
    moduleAdoption: 88,
    healthScore: 95,
    riskLevel: 'low',
    monthlyRevenue: 1800,
    supportTickets: 1,
    users: 22,
    avatar: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
    avatarAlt:
      'Oficina financiera profesional con gráficos y tablas en pantalla mostrando el espacio de Finance Pro'
  },
  {
    id: 5,
    name: 'Marketing Plus',
    email: 'team@marketingplus.com',
    status: 'suspended',
    plan: 'basic',
    region: 'Uruguay',
    lastLogin: new Date(Date.now() - 259200000),
    moduleAdoption: 30,
    healthScore: 42,
    riskLevel: 'critical',
    monthlyRevenue: 450,
    supportTickets: 12,
    users: 8,
    avatar: 'https://images.unsplash.com/photo-1693159682660-c125e71844d8',
    avatarAlt:
      'Agencia de marketing creativa con espacio de trabajo colorido y materiales de diseño'
  },
  {
    id: 6,
    name: 'Healthcare Systems',
    email: 'it@healthsys.com',
    status: 'active',
    plan: 'enterprise',
    region: 'Paraguay',
    lastLogin: new Date(Date.now() - 900000),
    moduleAdoption: 78,
    healthScore: 87,
    riskLevel: 'low',
    monthlyRevenue: 2800,
    supportTickets: 3,
    users: 52,
    avatar: 'https://images.unsplash.com/photo-1701605926170-b756af9fa0b8',
    avatarAlt:
      'Pasillo de hospital moderno con equipamiento médico representando las instalaciones de Healthcare Systems'
  }
];

const TenantDataGrid = ({ tenants = [], onTenantAction, externalSearchTerm = '', loading = false }) => {
  const [searchTerm, setSearchTerm] = useState(externalSearchTerm || '');
  const [sortConfig, setSortConfig] = useState({ key: 'healthScore', direction: 'desc' });
  const [filterConfig, setFilterConfig] = useState({
    status: 'all',
    plan: 'all',
    region: 'all',
    riskLevel: 'all'
  });
  const [openActionMenu, setOpenActionMenu] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setOpenActionMenu(null);
  }, [currentPage]);

  useEffect(() => {
    setSearchTerm(externalSearchTerm || '');
  }, [externalSearchTerm]);

  const dataSource = useMemo(
    () => (tenants && tenants.length ? tenants : DEFAULT_TENANTS),
    [tenants]
  );

  const statusOptions = [
  { value: 'all', label: 'Todos los Estados' },
  { value: 'active', label: 'Activo' },
  { value: 'warning', label: 'Advertencia' },
  { value: 'suspended', label: 'Suspendido' }];


  const planOptions = [
  { value: 'all', label: 'Todos los Planes' },
  { value: 'basic', label: 'Básico' },
  { value: 'professional', label: 'Profesional' },
  { value: 'enterprise', label: 'Empresarial' }];


  const regionOptions = [
  { value: 'all', label: 'Todas las Regiones' },
  { value: 'Paraguay', label: 'Paraguay' },
  { value: 'Brasil', label: 'Brasil' },
  { value: 'Argentina', label: 'Argentina' },
  { value: 'Uruguay', label: 'Uruguay' }];


  const riskOptions = [
  { value: 'all', label: 'Todos los Riesgos' },
  { value: 'low', label: 'Bajo' },
  { value: 'medium', label: 'Medio' },
  { value: 'high', label: 'Alto' },
  { value: 'critical', label: 'Crítico' }];


  const filteredAndSortedTenants = useMemo(() => {
    let filtered = dataSource?.filter((tenant) => {
      const matchesSearch = tenant?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
      tenant?.email?.toLowerCase()?.includes(searchTerm?.toLowerCase());
      const matchesStatus = filterConfig?.status === 'all' || tenant?.status === filterConfig?.status;
      const matchesPlan = filterConfig?.plan === 'all' || tenant?.plan === filterConfig?.plan;
      const matchesRegion = filterConfig?.region === 'all' || tenant?.region === filterConfig?.region;
      const matchesRisk = filterConfig?.riskLevel === 'all' || tenant?.riskLevel === filterConfig?.riskLevel;

      return matchesSearch && matchesStatus && matchesPlan && matchesRegion && matchesRisk;
    });

    if (sortConfig?.key) {
      filtered?.sort((a, b) => {
        let aValue = a?.[sortConfig?.key];
        let bValue = b?.[sortConfig?.key];

        if (sortConfig?.key === 'lastLogin') {
          aValue = new Date(aValue);
          bValue = new Date(bValue);
        }

        if (aValue < bValue) return sortConfig?.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig?.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [dataSource, searchTerm, filterConfig, sortConfig]);

  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedTenants?.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedTenants, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedTenants?.length / itemsPerPage);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev?.key === key && prev?.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getStatusBadge = (status) => {
    const configs = {
      active: { label: 'Activo', className: 'bg-success/10 text-success border-success/20' },
      warning: { label: 'Advertencia', className: 'bg-warning/10 text-warning border-warning/20' },
      suspended: { label: 'Suspendido', className: 'bg-error/10 text-error border-error/20' }
    };

    const config = configs?.[status] || configs?.active;
    return (
      <span className={`px-2 py-1 text-xs rounded-full border ${config?.className}`}>
        {config?.label}
      </span>);

  };

  const getRiskBadge = (riskLevel) => {
    const configs = {
      low: { label: 'Bajo', className: 'bg-success/10 text-success' },
      medium: { label: 'Medio', className: 'bg-warning/10 text-warning' },
      high: { label: 'Alto', className: 'bg-error/10 text-error' },
      critical: { label: 'Crítico', className: 'bg-error text-error-foreground' }
    };

    const config = configs?.[riskLevel] || configs?.low;
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${config?.className}`}>
        {config?.label}
      </span>);

  };

  const getHealthScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-error';
  };

  const formatTimeAgo = (date) => {
    if (!date) return 'N/D';
    const parsedDate = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(parsedDate?.getTime())) return 'N/D';
    const now = new Date();
    const diff = now - parsedDate;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 24) return `hace ${hours}h`;
    return `hace ${days}d`;
  };

  const triggerTenantAction = (tenant, action) => {
    onTenantAction?.(tenant?.id, action, tenant);
  };

  return (
    <div className="bg-card border rounded-lg shadow-neumorphic-outset">
      {/* Header and Filters */}
      <div className="p-6 border-b border-border">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Métricas de Tenants</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredAndSortedTenants?.length || 0} empresas encontradas
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Input
              type="search"
              placeholder="Buscar empresas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
              className="w-64" />

            <Button variant="outline" iconName="Download">
              Exportar
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Select
            options={statusOptions}
            value={filterConfig?.status}
            onChange={(value) => setFilterConfig((prev) => ({ ...prev, status: value }))}
            placeholder="Estado" />

          <Select
            options={planOptions}
            value={filterConfig?.plan}
            onChange={(value) => setFilterConfig((prev) => ({ ...prev, plan: value }))}
            placeholder="Plan" />

          <Select
            options={regionOptions}
            value={filterConfig?.region}
            onChange={(value) => setFilterConfig((prev) => ({ ...prev, region: value }))}
            placeholder="Región" />

          <Select
            options={riskOptions}
            value={filterConfig?.riskLevel}
            onChange={(value) => setFilterConfig((prev) => ({ ...prev, riskLevel: value }))}
            placeholder="Nivel de Riesgo" />

        </div>
      </div>
      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center space-x-1 hover:text-foreground transition-colors">

                  <span>Empresa</span>
                  <Icon name="ArrowUpDown" size={14} />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">Estado</th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">
                <button
                  onClick={() => handleSort('lastLogin')}
                  className="flex items-center space-x-1 hover:text-foreground transition-colors">

                  <span>Último Acceso</span>
                  <Icon name="ArrowUpDown" size={14} />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">
                <button
                  onClick={() => handleSort('moduleAdoption')}
                  className="flex items-center space-x-1 hover:text-foreground transition-colors">

                  <span>Adopción</span>
                  <Icon name="ArrowUpDown" size={14} />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">
                <button
                  onClick={() => handleSort('healthScore')}
                  className="flex items-center space-x-1 hover:text-foreground transition-colors">

                  <span>Salud</span>
                  <Icon name="ArrowUpDown" size={14} />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">Riesgo</th>
              <th className="text-left p-4 font-medium text-sm text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-sm text-muted-foreground">
                  Cargando métricas de tenants...
                </td>
              </tr>
            ) : paginatedTenants && paginatedTenants.length ? (
              paginatedTenants.map((tenant) => {
                const lastLoginDate = tenant?.lastLogin ? new Date(tenant?.lastLogin) : null;
                const lastLoginLabel =
                  lastLoginDate && !Number.isNaN(lastLoginDate?.getTime())
                    ? lastLoginDate?.toLocaleDateString('es-ES')
                    : 'N/D';
                const moduleAdoption =
                  typeof tenant?.moduleAdoption === 'number' ? tenant?.moduleAdoption : 0;
                const supportTickets = tenant?.supportTickets ?? 0;

                return (
                  <tr
                    key={tenant?.id}
                    className="border-b border-border hover:bg-muted/30 transition-colors"
                    onMouseLeave={() => setOpenActionMenu((prev) => (prev === tenant?.id ? null : prev))}
                  >
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={tenant?.avatar}
                          alt={tenant?.avatarAlt}
                          className="w-10 h-10 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = '/assets/images/no_image.png';
                          }}
                        />

                        <div>
                          <div className="font-medium text-foreground">{tenant?.name}</div>
                          <div className="text-sm text-muted-foreground">{tenant?.email}</div>
                          <div className="text-xs text-muted-foreground">
                            {tenant?.users} usuarios • {tenant?.region}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{getStatusBadge(tenant?.status)}</td>
                    <td className="p-4">
                      <div className="text-sm text-foreground">{formatTimeAgo(lastLoginDate)}</div>
                      <div className="text-xs text-muted-foreground">{lastLoginLabel}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${moduleAdoption}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-foreground">{moduleAdoption}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className={`text-lg font-bold ${getHealthScoreColor(tenant?.healthScore)}`}>
                        {tenant?.healthScore}
                      </div>
                      <div className="text-xs text-muted-foreground">{supportTickets} tickets</div>
                    </td>
                    <td className="p-4">{getRiskBadge(tenant?.riskLevel)}</td>
                    <td className="p-4">
                      <div className="relative flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => triggerTenantAction(tenant, 'view')}
                        >
                          <Icon name="Eye" size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => triggerTenantAction(tenant, 'edit')}
                        >
                          <Icon name="Edit" size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setOpenActionMenu((prev) => (prev === tenant?.id ? null : tenant?.id))
                          }
                        >
                          <Icon name="MoreHorizontal" size={16} />
                        </Button>

                        {openActionMenu === tenant?.id && (
                          <div className="absolute right-0 top-10 bg-popover text-popover-foreground rounded-xl shadow-lg border border-border w-48 z-20">
                            <div className="py-2 text-sm">
                              <button
                                className="w-full px-4 py-2 hover:bg-muted/20 flex items-center space-x-2 text-left"
                                onClick={() => {
                                  triggerTenantAction(tenant, 'open');
                                  setOpenActionMenu(null);
                                }}
                              >
                                <Icon name="Rocket" size={14} className="text-blue-400" />
                                <span>Abrir portal</span>
                              </button>
                              <button
                                className="w-full px-4 py-2 hover:bg-muted/20 flex items-center space-x-2 text-left"
                                onClick={() => {
                                  triggerTenantAction(tenant, 'risk');
                                  setOpenActionMenu(null);
                                }}
                              >
                                <Icon name="AlertCircle" size={14} className="text-amber-400" />
                                <span>Marcar en riesgo</span>
                              </button>
                              <button
                                className="w-full px-4 py-2 hover:bg-muted/20 flex items-center space-x-2 text-left"
                                onClick={() => {
                                  triggerTenantAction(tenant, 'archive');
                                  setOpenActionMenu(null);
                                }}
                              >
                                <Icon name="Archive" size={14} className="text-red-400" />
                                <span>Archivar tenant</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="p-10 text-center text-sm text-muted-foreground">
                  No se encontraron empresas con los filtros seleccionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Pagination */}
      {totalPages > 1 &&
      <div className="flex items-center justify-between p-4 border-t border-border">
          <div className="text-sm text-muted-foreground">
            Mostrando {(currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, filteredAndSortedTenants?.length || 0)} de {filteredAndSortedTenants?.length || 0} empresas
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}>

              <Icon name="ChevronLeft" size={16} />
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}>

                    {page}
                  </Button>);

            })}
            </div>
            
            <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}>

              <Icon name="ChevronRight" size={16} />
            </Button>
          </div>
        </div>
      }
    </div>);

};

export const TENANT_OPERATIONS_DEFAULT = DEFAULT_TENANTS;

export default TenantDataGrid;
