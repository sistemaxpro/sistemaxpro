import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import contactService from '../../services/contactService';
import ContactsTable from './components/ContactsTable';
import ContactFilters from './components/ContactFilters';
import ContactStats from './components/ContactStats';
import ContactForm from './components/ContactForm';
import BulkActions from './components/BulkActions';
import { Helmet } from 'react-helmet';
import { UserGroupIcon, PlusIcon, FunnelIcon, MagnifyingGlassIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const ContactManagementHub = () => {
  const { user, loading: authLoading } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    totalContacts: 0,
    activeContacts: 0,
    recentInteractions: 0,
    pendingFollowups: 0
  });

  // Filter states
  const [filters, setFilters] = useState({
    contact_type: 'all',
    status: 'all',
    assigned_to: 'all',
    sort_field: 'created_at',
    sort_order: 'desc'
  });

  // Load initial data
  useEffect(() => {
    if (!authLoading && user) {
      loadContacts();
      loadStats();
    }
  }, [user, authLoading, filters]);

  // Filter contacts based on search and filters
  useEffect(() => {
    let filtered = contacts;

    // Apply search filter
    if (searchTerm?.trim()) {
      const search = searchTerm?.toLowerCase();
      filtered = filtered?.filter(contact => 
        contact?.full_name?.toLowerCase()?.includes(search) ||
        contact?.email?.toLowerCase()?.includes(search) ||
        contact?.company_name?.toLowerCase()?.includes(search) ||
        contact?.phone?.includes(search)
      );
    }

    // Apply type filter
    if (filters?.contact_type !== 'all') {
      filtered = filtered?.filter(contact => contact?.contact_type === filters?.contact_type);
    }

    // Apply status filter
    if (filters?.status !== 'all') {
      filtered = filtered?.filter(contact => contact?.status === filters?.status);
    }

    // Apply assigned_to filter
    if (filters?.assigned_to !== 'all') {
      filtered = filtered?.filter(contact => contact?.assigned_to === filters?.assigned_to);
    }

    setFilteredContacts(filtered || []);
  }, [contacts, searchTerm, filters]);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const { data, error: contactsError } = await contactService?.getContacts({
        sort_field: filters?.sort_field,
        sort_order: filters?.sort_order,
        limit: 1000
      });

      if (contactsError) {
        setError('Error al cargar contactos: ' + contactsError?.message);
        setContacts([]);
      } else {
        setContacts(data || []);
        setError(null);
      }
    } catch (err) {
      setError('Error inesperado al cargar contactos');
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const { data, error: statsError } = await contactService?.getDashboardStats();
      if (!statsError && data) {
        setStats(data);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleCreateContact = async (contactData) => {
    try {
      const { data, error } = await contactService?.createContact({
        ...contactData,
        user_id: user?.id
      });

      if (error) {
        setError('Error al crear contacto: ' + error?.message);
        return false;
      }

      setContacts(prev => [data, ...(prev || [])]);
      setShowContactForm(false);
      await loadStats();
      return true;
    } catch (err) {
      setError('Error inesperado al crear contacto');
      return false;
    }
  };

  const handleUpdateContact = async (contactId, contactData) => {
    try {
      const { data, error } = await contactService?.updateContact(contactId, contactData);

      if (error) {
        setError('Error al actualizar contacto: ' + error?.message);
        return false;
      }

      setContacts(prev => prev?.map(contact => 
        contact?.id === contactId ? data : contact
      ));
      setEditingContact(null);
      setShowContactForm(false);
      return true;
    } catch (err) {
      setError('Error inesperado al actualizar contacto');
      return false;
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este contacto?')) {
      return;
    }

    try {
      const { error } = await contactService?.deleteContact(contactId);

      if (error) {
        setError('Error al eliminar contacto: ' + error?.message);
        return;
      }

      setContacts(prev => prev?.filter(contact => contact?.id !== contactId));
      await loadStats();
    } catch (err) {
      setError('Error inesperado al eliminar contacto');
    }
  };

  const handleBulkAction = async (action, contactIds) => {
    try {
      switch (action) {
        case 'delete':
          if (!window.confirm(`¿Eliminar ${contactIds?.length} contactos seleccionados?`)) {
            return;
          }
          const { error } = await contactService?.bulkDeleteContacts(contactIds);
          if (error) {
            setError('Error en eliminación masiva: ' + error?.message);
            return;
          }
          setContacts(prev => prev?.filter(contact => !contactIds?.includes(contact?.id)));
          break;

        case 'activate':
          const { error: activateError } = await contactService?.bulkUpdateContacts(contactIds, { status: 'active' });
          if (activateError) {
            setError('Error al activar contactos: ' + activateError?.message);
            return;
          }
          setContacts(prev => prev?.map(contact => 
            contactIds?.includes(contact?.id) ? { ...contact, status: 'active' } : contact
          ));
          break;

        case 'deactivate':
          const { error: deactivateError } = await contactService?.bulkUpdateContacts(contactIds, { status: 'inactive' });
          if (deactivateError) {
            setError('Error al desactivar contactos: ' + deactivateError?.message);
            return;
          }
          setContacts(prev => prev?.map(contact => 
            contactIds?.includes(contact?.id) ? { ...contact, status: 'inactive' } : contact
          ));
          break;

        default:
          break;
      }
      
      setSelectedContacts([]);
      await loadStats();
    } catch (err) {
      setError('Error en acción masiva');
    }
  };

  const handleExport = async () => {
    try {
      const { data, error } = await contactService?.exportContacts(filters);
      
      if (error) {
        setError('Error al exportar: ' + error?.message);
        return;
      }

      // Create CSV content
      const headers = Object.keys(data?.[0] || {});
      const csvContent = [
        headers?.join(','),
        ...data?.map(row => headers?.map(header => `"${row?.[header] || ''}"`)?.join(','))
      ]?.join('\n');

      // Download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link?.setAttribute('href', url);
      link?.setAttribute('download', `contactos_${new Date()?.toISOString()?.split('T')?.[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body?.appendChild(link);
      link?.click();
      document.body?.removeChild(link);
    } catch (err) {
      setError('Error al generar exportación');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso Requerido</h2>
          <p className="text-gray-600">Debe iniciar sesión para acceder al sistema de contactos.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Centro de Gestión de Contactos | SaaS Analytics Hub</title>
        <meta name="description" content="Gestione todos sus contactos comerciales con sistema de kardex integrado" />
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <UserGroupIcon className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Centro de Gestión de Contactos</h1>
                  <p className="text-sm text-gray-600">Gestione contactos comerciales con historial completo</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <FunnelIcon className="h-4 w-4 mr-2" />
                  Filtros
                </button>

                <button
                  onClick={handleExport}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                  Exportar
                </button>

                <button
                  onClick={() => {
                    setEditingContact(null);
                    setShowContactForm(true);
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Nuevo Contacto
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => setError(null)}
                      className="text-sm font-medium text-red-800 hover:text-red-600"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats */}
          <ContactStats stats={stats} />

          {/* Filters */}
          {showFilters && (
            <ContactFilters
              filters={filters}
              onFiltersChange={setFilters}
              onClose={() => setShowFilters(false)}
            />
          )}

          {/* Search and Actions */}
          <div className="bg-white rounded-lg shadow-sm border mb-6">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e?.target?.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Buscar contactos..."
                  />
                </div>

                {/* Bulk Actions */}
                {selectedContacts?.length > 0 && (
                  <BulkActions
                    selectedCount={selectedContacts?.length}
                    onAction={(action) => handleBulkAction(action, selectedContacts)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Contacts Table */}
          <ContactsTable
            contacts={filteredContacts}
            loading={loading}
            selectedContacts={selectedContacts}
            onSelectContacts={setSelectedContacts}
            onEditContact={(contact) => {
              setEditingContact(contact);
              setShowContactForm(true);
            }}
            onDeleteContact={handleDeleteContact}
            onViewKardex={(contact) => {
              // Navigate to contact profile with kardex
              window.location.href = `/contact-profile-details?id=${contact?.id}`;
            }}
          />
        </div>

        {/* Contact Form Modal */}
        {showContactForm && (
          <ContactForm
            contact={editingContact}
            onSave={editingContact ? 
              (data) => handleUpdateContact(editingContact?.id, data) : 
              handleCreateContact
            }
            onCancel={() => {
              setShowContactForm(false);
              setEditingContact(null);
            }}
          />
        )}
      </div>
    </>
  );
};

export default ContactManagementHub;