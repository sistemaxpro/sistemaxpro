import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Mail, Activity, Plus, Search, Filter } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { tenantService } from '../../services/tenantService';
import TenantSelector from './components/TenantSelector';
import UserStatsCards from './components/UserStatsCards';
import UsersTable from './components/UsersTable';
import InvitationModal from './components/InvitationModal';
import UserRoleModal from './components/UserRoleModal';
import AuditLogPanel from './components/AuditLogPanel';
import InvitationsPanel from './components/InvitationsPanel';

export default function TenantUserManagement() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State management
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('users');
  
  // Modal states
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Real-time subscription
  const [realtimeChannel, setRealtimeChannel] = useState(null);

  // Load companies on mount
  useEffect(() => {
    if (user) {
      loadCompanies();
    }
  }, [user]);

  // Handle company selection from URL params
  useEffect(() => {
    const companyId = searchParams?.get('company');
    if (companyId && companies?.length > 0) {
      const company = companies?.find(c => c?.id === companyId);
      if (company) {
        setSelectedCompany(company);
      }
    } else if (companies?.length > 0 && !selectedCompany) {
      // Auto-select first company if none selected
      setSelectedCompany(companies?.[0]);
      setSearchParams({ company: companies?.[0]?.id });
    }
  }, [companies, searchParams]);

  // Load data when company changes
  useEffect(() => {
    if (selectedCompany) {
      loadCompanyData();
      setupRealtimeSubscription();
    }
    return () => {
      if (realtimeChannel) {
        tenantService?.unsubscribeFromCompanyChanges(realtimeChannel);
      }
    };
  }, [selectedCompany]);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const data = await tenantService?.getCompanies();
      setCompanies(data || []);
    } catch (error) {
      console.error('Error loading companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCompanyData = async () => {
    if (!selectedCompany) return;
    
    try {
      setLoading(true);
      const [usersData, invitationsData, statsData, auditData] = await Promise.all([
        tenantService?.getCompanyUsers(selectedCompany?.id),
        tenantService?.getInvitations(selectedCompany?.id),
        tenantService?.getUserStats(selectedCompany?.id),
        tenantService?.getAuditLogs(selectedCompany?.id, 20)
      ]);
      
      setUsers(usersData || []);
      setInvitations(invitationsData || []);
      setUserStats(statsData || {});
      setAuditLogs(auditData || []);
    } catch (error) {
      console.error('Error loading company data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    if (realtimeChannel) {
      tenantService?.unsubscribeFromCompanyChanges(realtimeChannel);
    }
    
    if (selectedCompany) {
      const channel = tenantService?.subscribeToCompanyChanges(
        selectedCompany?.id,
        (payload) => {
          // Reload data on changes
          loadCompanyData();
        }
      );
      setRealtimeChannel(channel);
    }
  };

  const handleCompanySelect = (company) => {
    setSelectedCompany(company);
    setSearchParams({ company: company?.id });
  };

  const handleInviteUser = async (email, role) => {
    try {
      await tenantService?.inviteUser(selectedCompany?.id, email, role);
      setShowInviteModal(false);
      loadCompanyData(); // Reload to show new invitation
    } catch (error) {
      console.error('Error inviting user:', error);
    }
  };

  const handleUpdateUserRole = async (membershipId, newRole) => {
    try {
      await tenantService?.updateUserRole(membershipId, newRole);
      setShowRoleModal(false);
      setSelectedUser(null);
      loadCompanyData(); // Reload to show changes
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const handleDeactivateUser = async (membershipId) => {
    try {
      await tenantService?.deactivateUser(membershipId);
      loadCompanyData(); // Reload to show changes
    } catch (error) {
      console.error('Error deactivating user:', error);
    }
  };

  const handleActivateUser = async (membershipId) => {
    try {
      await tenantService?.activateUser(membershipId);
      loadCompanyData(); // Reload to show changes
    } catch (error) {
      console.error('Error activating user:', error);
    }
  };

  // Filter users based on search and filters
  const filteredUsers = users?.filter(user => {
    const matchesSearch = user?.full_name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                         user?.email?.toLowerCase()?.includes(searchTerm?.toLowerCase());
    const matchesRole = roleFilter === 'all' || user?.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && user?.is_active) ||
                         (statusFilter === 'inactive' && !user?.is_active);
    
    return matchesSearch && matchesRole && matchesStatus;
  }) || [];

  if (loading && !selectedCompany) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tenant data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Tenant User Management</h1>
                <p className="text-sm text-gray-500">Manage users, roles, and permissions</p>
              </div>
            </div>
            
            {/* Tenant Selector */}
            <TenantSelector
              companies={companies}
              selectedCompany={selectedCompany}
              onCompanySelect={handleCompanySelect}
            />
          </div>
        </div>
      </div>
      {selectedCompany && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* User Statistics */}
          <UserStatsCards stats={userStats} />

          {/* Main Content */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Left Column - Users Management */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow">
                {/* Tabs */}
                <div className="border-b border-gray-200">
                  <nav className="flex space-x-8 px-6">
                    <button
                      onClick={() => setActiveTab('users')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'users' ?'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Users className="inline-block w-4 h-4 mr-2" />
                      Users ({filteredUsers?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('invitations')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'invitations' ?'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Mail className="inline-block w-4 h-4 mr-2" />
                      Invitations ({invitations?.length || 0})
                    </button>
                  </nav>
                </div>

                {/* Filters and Actions */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    {/* Search and Filters */}
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search users..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e?.target?.value)}
                          className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      {activeTab === 'users' && (
                        <>
                          <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e?.target?.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">All Roles</option>
                            <option value="owner">Owner</option>
                            <option value="admin">Admin</option>
                            <option value="manager">Manager</option>
                            <option value="user">User</option>
                            <option value="guest">Guest</option>
                          </select>
                          
                          <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e?.target?.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </>
                      )}
                    </div>

                    {/* Actions */}
                    <button
                      onClick={() => setShowInviteModal(true)}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Invite User
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {activeTab === 'users' ? (
                    <UsersTable
                      users={filteredUsers}
                      loading={loading}
                      onEditRole={(user) => {
                        setSelectedUser(user);
                        setShowRoleModal(true);
                      }}
                      onDeactivateUser={handleDeactivateUser}
                      onActivateUser={handleActivateUser}
                    />
                  ) : (
                    <InvitationsPanel
                      invitations={invitations}
                      loading={loading}
                      onResendInvitation={(id) => tenantService?.resendInvitation(id)}
                      onCancelInvitation={(id) => tenantService?.cancelInvitation(id)}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Activity & Audit */}
            <div className="lg:col-span-1">
              <AuditLogPanel auditLogs={auditLogs} loading={loading} />
            </div>
          </div>
        </div>
      )}
      {/* Modals */}
      {showInviteModal && (
        <InvitationModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          onInvite={handleInviteUser}
          companyName={selectedCompany?.name}
        />
      )}
      {showRoleModal && selectedUser && (
        <UserRoleModal
          isOpen={showRoleModal}
          onClose={() => {
            setShowRoleModal(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
          onUpdateRole={handleUpdateUserRole}
        />
      )}
    </div>
  );
}