import React, { useState } from 'react';
import {
  BuildingOffice2Icon,
  UsersIcon,
  EyeIcon,
  PencilIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

const PLAN_LABELS = {
  starter: 'Inicial',
  professional: 'Profesional',
  enterprise: 'Empresarial',
  custom: 'Personalizado'
};

const TenantTable = ({ tenants, onStatusUpdate }) => {
  const [selectedTenants, setSelectedTenants] = useState([]);
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Get status badge configuration
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: {
        icon: CheckCircleIcon,
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        label: 'Activo'
      },
      trial: {
        icon: ClockIcon,
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        label: 'En prueba'
      },
      suspended: {
        icon: ExclamationTriangleIcon,
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        label: 'Suspendido'
      },
      cancelled: {
        icon: XCircleIcon,
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
        label: 'Cancelado'
      }
    };

    const config = statusConfig?.[status] || statusConfig?.active;
    const IconComponent = config?.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config?.bgColor} ${config?.textColor}`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config?.label}
      </span>
    );
  };

  // Get plan badge configuration
  const getPlanBadge = (plan) => {
    const planConfig = {
      starter: { bgColor: 'bg-blue-100', textColor: 'text-blue-800' },
      professional: { bgColor: 'bg-purple-100', textColor: 'text-purple-800' },
      enterprise: { bgColor: 'bg-indigo-100', textColor: 'text-indigo-800' },
      custom: { bgColor: 'bg-gray-100', textColor: 'text-gray-800' }
    };

    const config = planConfig?.[plan] || planConfig?.starter;
    const label = PLAN_LABELS?.[plan] || plan;

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${config?.bgColor} ${config?.textColor}`}>
        {label}
      </span>
    );
  };

  const formatDate = (value) => {
    if (!value) return 'N/D';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 'N/D' : parsed.toLocaleDateString();
  };

  // Handle row selection
  const handleRowSelect = (tenantId) => {
    setSelectedTenants((prev) =>
      prev?.includes(tenantId)
        ? prev?.filter((id) => id !== tenantId)
        : [...prev, tenantId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedTenants?.length === tenants?.length) {
      setSelectedTenants([]);
    } else {
      setSelectedTenants(tenants?.map((t) => t?.id));
    }
  };

  // Toggle row expansion
  const toggleRowExpansion = (tenantId) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet?.has(tenantId)) {
        newSet?.delete(tenantId);
      } else {
        newSet?.add(tenantId);
      }
      return newSet;
    });
  };

  // Calculate days remaining for trial
  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end - now;
    const diffDays = Math?.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (!tenants?.length) {
    return (
      <div className="text-center py-12">
        <BuildingOffice2Icon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Aún no hay tenants registrados</h3>
        <p className="mt-1 text-sm text-gray-500">
          Crea tu primer tenant para comenzar a gestionar la plataforma.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left">
              <input
                type="checkbox"
                checked={selectedTenants?.length === tenants?.length}
                onChange={handleSelectAll}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Organización
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Plan y estado
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Usuarios
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Última actividad
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Uso
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {tenants?.map((tenant) => {
            const isExpanded = expandedRows?.has(tenant?.id);
            const subscription = tenant?.tenant_subscriptions?.[0];
            const lastActivity = tenant?.last_activity || tenant?.updated_at || tenant?.created_at;
            const userCount = tenant?.tenant_users?.count ?? tenant?.usage?.user_count ?? tenant?.user_count ?? 0;
            const userLimit = tenant?.max_users ?? tenant?.usage?.user_limit ?? tenant?.user_limit ?? 0;
            const storageUsed = tenant?.usage?.storage_gb ?? tenant?.storage_used ?? 0;
            const storageLimit = tenant?.storage_limit_gb ?? tenant?.usage?.storage_limit_gb ?? tenant?.storage_limit ?? null;
            const apiCalls = tenant?.usage?.api_calls ?? tenant?.api_calls_today ?? 0;
            const apiLimit = tenant?.api_rate_limit ?? tenant?.usage?.api_limit ?? null;
            const modules = Array.isArray(tenant?.usage?.active_modules) ? tenant?.usage?.active_modules : [];
            const isActive = tenant?.is_active ?? tenant?.subscription_status !== 'cancelled';
            const daysRemaining = getDaysRemaining(subscription?.end_date);

            return (
              <React.Fragment key={tenant?.id}>
                <tr className={`hover:bg-gray-50 ${selectedTenants?.includes(tenant?.id) ? 'bg-blue-50' : ''}`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedTenants?.includes(tenant?.id)}
                      onChange={() => handleRowSelect(tenant?.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <BuildingOffice2Icon className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {tenant?.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          RUC: {tenant?.ruc}
                        </div>
                        <div className="text-xs text-gray-400">
                          {tenant?.razon_social}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {getPlanBadge(tenant?.plan_type)}
                      {getStatusBadge(tenant?.subscription_status)}
                      {tenant?.subscription_status === 'trial' && daysRemaining !== null && (
                        <div className="text-xs text-gray-500">
                          {daysRemaining} días restantes
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UsersIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">
                        {userCount}
                      </span>
                      {userLimit ? (
                        <span className="text-xs text-gray-500 ml-1">/ {userLimit}</span>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(lastActivity)}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      Almacenamiento: {storageUsed}GB
                      {storageLimit ? ` / ${storageLimit}GB` : ''}
                    </div>
                    <div className="text-xs text-gray-500">
                      API: {apiCalls}
                      {apiLimit ? ` / ${apiLimit}` : ''} llamadas
                    </div>
                    {modules?.length > 0 && (
                      <div className="text-xs text-gray-500 truncate">
                        Módulos: {modules.join(', ')}
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => toggleRowExpansion(tenant?.id)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title="Ver detalles"
                      >
                        <ChevronDownIcon className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                      <button
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title="Ver"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="text-gray-600 hover:text-gray-900 p-1"
                        title="Editar"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <div className="relative">
                        <select
                          value={tenant?.subscription_status}
                        onChange={(e) => onStatusUpdate?.(tenant?.id, e?.target?.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                          <option value="active">Activo</option>
                          <option value="trial">En prueba</option>
                          <option value="suspended">Suspendido</option>
                          <option value="cancelled">Cancelado</option>
                      </select>
                    </div>
                  </div>
                  </td>
                </tr>
                {/* Expanded Row */}
                {isExpanded && (
                  <tr className="bg-gray-50">
                    <td colSpan="7" className="px-6 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Detalles de suscripción</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>Plan: {PLAN_LABELS?.[tenant?.plan_type] || tenant?.plan_type}</p>
                            <p>Precio mensual: ${subscription?.monthly_price || 0}</p>
                            <p>Fecha de inicio: {formatDate(subscription?.start_date)}</p>
                            <p>Fecha de finalización: {formatDate(subscription?.end_date)}</p>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Configuración</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>Usuarios máximos: {userLimit || 'Configurable'}</p>
                            <p>Límite de almacenamiento: {storageLimit ? `${storageLimit}GB` : 'Configurable'}</p>
                            <p>Límite de API: {apiLimit || 'Configurable'}</p>
                            <p>Dominio personalizado: {tenant?.custom_domain || 'No definido'}</p>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Información del propietario</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>Creado el: {formatDate(tenant?.created_at)}</p>
                            <p>Actualizado el: {formatDate(tenant?.updated_at)}</p>
                            <p>Activo: {isActive ? 'Sí' : 'No'}</p>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
      {/* Bulk Actions */}
      {selectedTenants?.length > 0 && (
        <div className="bg-blue-50 border-t border-blue-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-sm text-blue-700">
                {selectedTenants?.length}{' '}
                {selectedTenants?.length === 1 ? 'empresa seleccionada' : 'empresas seleccionadas'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                Actualizar estado
              </button>
              <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700">
                Exportar selección
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantTable;
