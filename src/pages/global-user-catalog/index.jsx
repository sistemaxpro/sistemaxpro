import { Activity, Download, Search, Settings, UserPlus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getGlobalUsers,
  getUserActivity,
  getUserStats,
  searchUsers,
  subscribeToUserChanges,
} from '../../services/globalUserService';
import AssignmentTemplates from './components/AssignmentTemplates';
import BulkUserActions from './components/BulkUserActions';
import RoleHierarchy from './components/RoleHierarchy';
import UserActivityFeed from './components/UserActivityFeed';
import UserFilters from './components/UserFilters';
import UserFormModal from './components/UserFormModal';
import UserKPICards from './components/UserKPICards';
import UserListingTable from './components/UserListingTable';

export default function GlobalUserCatalog() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({
    role: 'all',
    status: 'all',
    tenant: 'all',
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  // Subscribe to real-time changes
  useEffect(() => {
    const unsubscribe = subscribeToUserChanges(() => {
      loadData();
    });

    return unsubscribe;
  }, []);

  // Load data based on filters
  useEffect(() => {
    if (searchQuery || activeFilters?.role !== 'all' || activeFilters?.status !== 'all') {
      handleSearch();
    } else {
      loadUsers();
    }
  }, [searchQuery, activeFilters]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [usersData, statsData, activityData] = await Promise.all([
        getGlobalUsers(),
        getUserStats(),
        getUserActivity(10),
      ]);

      setUsers(usersData || []);
      setStats(statsData);
      setActivity(activityData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await getGlobalUsers(activeFilters);
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);

      const searchParams = {
        search: searchQuery,
        ...activeFilters,
      };

      const data = await searchUsers(searchParams);
      setUsers(data || []);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterKey, value) => {
    setActiveFilters((prev) => ({
      ...prev,
      [filterKey]: value,
    }));
  };

  const handleUserSelection = (userId, isSelected) => {
    setSelectedUsers((prev) =>
      isSelected ? [...prev, userId] : prev?.filter((id) => id !== userId)
    );
  };

  const handleSelectAll = (isSelected) => {
    setSelectedUsers(isSelected ? users?.map((user) => user?.id) || [] : []);
  };

  const handleBulkAction = (action) => {
    setShowBulkActions(true);
  };

  const handleExportUsers = () => {
    try {
      const exportData =
        users?.map((user) => ({
          'Full Name': user?.full_name,
          Email: user?.email,
          'Global Role': user?.role,
          'Tenant Assignments': user?.tenant_assignments?.length || 0,
          'Last Activity': user?.updated_at,
          Status: user?.tenant_assignments?.some((t) => t?.is_active) ? 'Active' : 'Inactive',
        })) || [];

      const csv = [
        Object.keys(exportData?.[0] || {})?.join(','),
        ...exportData?.map((row) => Object.values(row)?.join(',')),
      ]?.join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `global-users-${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
      a?.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting users:', error);
    }
  };

  if (loading && !users?.length) {
    return (
      <div className="w-screen h-screen min-h-screen min-w-full bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Cargando catálogo global de usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen min-h-screen min-w-full bg-gray-50 flex flex-col">
      {/* Encabezado */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="w-full px-2 sm:px-2 lg:px-2">
          <div className="flex justify-between items-center py-2">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Catálogo Global de Usuarios</h1>
                <p className="text-sm text-gray-500">
                  Directorio centralizado de usuarios para control de acceso en toda la plataforma
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleExportUsers}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </button>
              {selectedUsers?.length > 0 && (
                <button
                  onClick={() => setShowBulkActions(true)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Acciones masivas ({selectedUsers?.length})
                </button>
              )}
              <button
                onClick={() => setShowUserForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Invitar usuario
              </button>
            </div>
          </div>

          {/* Buscador y filtros */}
          <div className="pb-2">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-1 lg:space-y-0 lg:space-x-2">
              <div className="flex-1 max-w-lg">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e?.target?.value)}
                    placeholder="Buscar usuarios por nombre, correo o rol..."
                    className="w-full pl-8 pr-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
              <UserFilters
                filters={activeFilters}
                onFilterChange={handleFilterChange}
                stats={stats}
              />
            </div>
          </div>
        </div>
      </div>
      {/* Contenido principal */}
      <div className="flex-1 w-full px-0 py-0 flex flex-row overflow-hidden">
        <div className="flex-1 flex flex-col lg:flex-row gap-2 h-full">
          {/* Área principal */}
          <div className="flex-1 flex flex-col space-y-2 h-full overflow-auto px-2 py-2">
            <UserKPICards stats={stats} loading={loading} />
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col">
              <div className="px-2 py-2 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900">Usuarios de la plataforma</h2>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Activity className="h-4 w-4" />
                    <span>{users?.length || 0} usuarios</span>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-auto">
                <UserListingTable
                  users={users}
                  loading={loading}
                  selectedUsers={selectedUsers}
                  onUserSelect={handleUserSelection}
                  onSelectAll={handleSelectAll}
                  onRefresh={loadData}
                  onEdit={(user) => {
                    setEditingUser(user);
                    setShowUserForm(true);
                  }}
                />
              </div>
            </div>
          </div>
          {/* Barra lateral derecha */}
          <div className="lg:w-80 w-full lg:col-span-1 space-y-2 h-full overflow-auto px-2 py-2 bg-transparent">
            <RoleHierarchy />
            <UserActivityFeed activity={activity} />
            <AssignmentTemplates />
          </div>
        </div>
      </div>
      {/* Modales */}
      {showUserForm && (
        <UserFormModal
          isOpen={showUserForm}
          user={editingUser}
          onClose={() => {
            setShowUserForm(false);
            setEditingUser(null);
          }}
          onSuccess={() => {
            loadData();
            setEditingUser(null);
            setShowUserForm(false);
          }}
        />
      )}
      {showBulkActions && (
        <BulkUserActions
          isOpen={showBulkActions}
          onClose={() => setShowBulkActions(false)}
          selectedUsers={selectedUsers}
          onSuccess={() => {
            loadData();
            setSelectedUsers([]);
            setShowBulkActions(false);
          }}
        />
      )}
    </div>
  );
}
