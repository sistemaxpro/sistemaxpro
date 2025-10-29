import { formatDistanceToNow } from 'date-fns';
import { Activity, Building2, Edit, MoreVertical, Shield, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../../lib/supabase';

const UserStatusBadge = ({ isActive, isPending }) => {
  if (isPending) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        Pendiente
      </span>
    );
  }
  if (isActive) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Activo
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
      Inactivo
    </span>
  );
};

const UserRow = ({ user, isSelected, onSelect, onEdit, onDelete, onToggleActive }) => {
  const [showActions, setShowActions] = useState(false);
  const [menuError, setMenuError] = useState('');
  const isActive = user?.is_active ?? user?.tenant_assignments?.some((a) => a?.is_active);
  const isPending = user?.tenant_assignments?.some((a) => !a?.joined_at);
  const lastActivity = user?.updated_at
    ? formatDistanceToNow(new Date(user.updated_at), { addSuffix: true })
    : 'Nunca';

  return (
    <tr className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}>
      <td className="px-6 py-4 whitespace-nowrap">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect?.(user?.id, e?.target?.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {user?.full_name || 'Usuario sin nombre'}
            </div>
            <div className="text-sm text-gray-500">{user?.email}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">{user?.role}</td>
      <td className="px-6 py-4">{user?.tenant_assignments?.length || 0}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <Activity className="h-4 w-4 text-gray-400" />
          <span>{lastActivity}</span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <UserStatusBadge isActive={isActive} isPending={isPending} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="inline-block relative">
          <button
            onClick={() => setShowActions((v) => !v)}
            className="inline-flex items-center p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-md"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {showActions && (
            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
              {menuError && <div className="p-2 text-red-600 text-xs">{menuError}</div>}
              <div className="py-1">
                <button
                  onClick={() => {
                    try {
                      if (!user) throw new Error('Usuario no definido');
                      console.log('Editar usuario', user);
                      onEdit?.(user);
                      setShowActions(false);
                      setMenuError('');
                    } catch (err) {
                      setMenuError(err.message);
                    }
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Edit className="h-4 w-4 mr-3" />
                  Editar perfil
                </button>
                <button
                  onClick={() => {
                    setShowActions(false);
                    setMenuError('');
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Building2 className="h-4 w-4 mr-3" />
                  Modificar asignaciones
                </button>
                <button
                  onClick={() => {
                    setShowActions(false);
                    setMenuError('');
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Shield className="h-4 w-4 mr-3" />
                  Actualizar rol
                </button>
                {/* Acción de activar/desactivar removida del menú. Ahora estará en el modal de edición. */}
                <button
                  onClick={() => {
                    try {
                      if (!user) throw new Error('Usuario no definido');
                      console.log('Eliminar usuario', user);
                      onDelete?.(user);
                      setShowActions(false);
                      setMenuError('');
                    } catch (err) {
                      setMenuError(err.message);
                    }
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-3" />
                  Eliminar acceso
                </button>
              </div>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
};

export default function UserListingTable({
  users,
  loading,
  selectedUsers = [],
  onUserSelect,
  onSelectAll,
  onRefresh,
  onEdit = () => {},
  onDelete = () => {},
}) {
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev?.key === key && prev?.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedUsers = users?.length
    ? [...users].sort((a, b) => {
        let aValue = a?.[sortConfig?.key];
        let bValue = b?.[sortConfig?.key];
        if (sortConfig?.key === 'tenant_assignments') {
          aValue = a?.tenant_assignments?.length || 0;
          bValue = b?.tenant_assignments?.length || 0;
        }
        if (aValue < bValue) return sortConfig?.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig?.direction === 'asc' ? 1 : -1;
        return 0;
      })
    : [];

  const isAllSelected = selectedUsers?.length === users?.length && users?.length > 0;
  const isIndeterminate = selectedUsers?.length > 0 && selectedUsers?.length < (users?.length || 0);

  // Acción para activar/desactivar usuario
  const handleToggleActive = async (user) => {
    const newActive = !user?.is_active;
    const { error } = await supabase
      .from('user_profiles')
      .update({ is_active: newActive })
      .eq('id', user.id);
    if (!error) {
      if (onRefresh) {
        onRefresh();
      } else {
        // Si no hay función de refresco, actualizar el estado local manualmente
        // Esto requiere que el componente padre pase una función para actualizar la lista
        // Aquí solo se muestra el patrón
      }
    } else {
      alert('Error al actualizar el estado del usuario');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="space-y-4 p-6">
          {[...Array(5)]?.map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/6"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!users?.length) {
    return (
      <div className="text-center py-12">
        <Users className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron usuarios</h3>
        <p className="mt-1 text-sm text-gray-500">
          Prueba ajustando los filtros o criterios de búsqueda.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <input
                type="checkbox"
                checked={isAllSelected}
                ref={(input) => {
                  if (input) input.indeterminate = isIndeterminate;
                }}
                onChange={(e) => onSelectAll?.(e?.target?.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </th>
            <th
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('full_name')}
            >
              Usuario
            </th>
            <th
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('role')}
            >
              Rol Global
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Asignaciones Tenant
            </th>
            <th
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('updated_at')}
            >
              Última actividad
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {Array.isArray(sortedUsers) && sortedUsers.length > 0
            ? sortedUsers.map((user) => (
                <UserRow
                  key={user?.id}
                  user={user}
                  isSelected={selectedUsers?.includes(user?.id)}
                  onSelect={onUserSelect}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleActive={handleToggleActive}
                />
              ))
            : null}
        </tbody>
      </table>
    </div>
  );
}
