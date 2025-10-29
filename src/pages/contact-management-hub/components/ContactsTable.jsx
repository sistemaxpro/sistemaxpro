import React from 'react';
import { 
  EyeIcon, 
  PencilIcon, 
  TrashIcon,
  PhoneIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const ContactsTable = ({
  contacts = [],
  loading = false,
  selectedContacts = [],
  onSelectContacts,
  onEditContact,
  onDeleteContact,
  onViewKardex
}) => {
  const handleSelectAll = (checked) => {
    if (checked) {
      onSelectContacts?.(contacts?.map(contact => contact?.id) || []);
    } else {
      onSelectContacts?.([]);
    }
  };

  const handleSelectContact = (contactId, checked) => {
    if (checked) {
      onSelectContacts?.([...(selectedContacts || []), contactId]);
    } else {
      onSelectContacts?.(selectedContacts?.filter(id => id !== contactId) || []);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800', label: 'Activo' },
      inactive: { color: 'bg-gray-100 text-gray-800', label: 'Inactivo' },
      archived: { color: 'bg-red-100 text-red-800', label: 'Archivado' }
    };

    const config = statusConfig?.[status] || statusConfig?.active;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      client: { color: 'bg-blue-100 text-blue-800', label: 'Cliente' },
      supplier: { color: 'bg-purple-100 text-purple-800', label: 'Proveedor' },
      employee: { color: 'bg-indigo-100 text-indigo-800', label: 'Empleado' },
      lead: { color: 'bg-yellow-100 text-yellow-800', label: 'Prospecto' },
      other: { color: 'bg-gray-100 text-gray-800', label: 'Otro' }
    };

    const config = typeConfig?.[type] || typeConfig?.other;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  const getPriorityIcon = (priority) => {
    if (priority === 1) {
      return <div className="w-2 h-2 bg-red-500 rounded-full" title="Alta prioridad" />;
    } else if (priority === 2) {
      return <div className="w-2 h-2 bg-yellow-500 rounded-full" title="Media prioridad" />;
    }
    return <div className="w-2 h-2 bg-green-500 rounded-full" title="Baja prioridad" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: es });
    } catch {
      return '-';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando contactos...</p>
        </div>
      </div>
    );
  }

  if (!contacts?.length) {
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-8 text-center">
          <BuildingOfficeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay contactos</h3>
          <p className="text-gray-600">Comience agregando su primer contacto al sistema.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedContacts?.length === contacts?.length && contacts?.length > 0}
                  onChange={(e) => handleSelectAll(e?.target?.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contacto
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Información
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tipo
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Última Interacción
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contacts?.map((contact) => (
              <tr key={contact?.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedContacts?.includes(contact?.id)}
                    onChange={(e) => handleSelectContact(contact?.id, e?.target?.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    {getPriorityIcon(contact?.priority)}
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {contact?.full_name || 'Sin nombre'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {contact?.company_name || 'Sin empresa'}
                      </div>
                      {contact?.job_title && (
                        <div className="text-xs text-gray-400">
                          {contact?.job_title}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-1">
                    {contact?.email && (
                      <div className="flex items-center text-sm text-gray-600">
                        <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="truncate max-w-xs">{contact?.email}</span>
                      </div>
                    )}
                    {contact?.phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{contact?.phone}</span>
                      </div>
                    )}
                    {contact?.city && (
                      <div className="text-xs text-gray-500">
                        {contact?.city}, {contact?.country || 'Paraguay'}
                      </div>
                    )}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {getTypeBadge(contact?.contact_type)}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(contact?.status)}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {contact?.last_interaction_date ? formatDate(contact?.last_interaction_date) : 'Sin interacciones'}
                  </div>
                  {contact?.next_followup_date && (
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <ClockIcon className="h-3 w-3 mr-1" />
                      Próximo: {formatDate(contact?.next_followup_date)}
                    </div>
                  )}
                  {contact?.interactions_count?.[0]?.count && (
                    <div className="text-xs text-blue-600 mt-1">
                      {contact?.interactions_count?.[0]?.count} interacciones
                    </div>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => onViewKardex?.(contact)}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-50"
                      title="Ver Kardex"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => onEditContact?.(contact)}
                      className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50"
                      title="Editar"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => onDeleteContact?.(contact?.id)}
                      className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                      title="Eliminar"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Table Footer */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Mostrando {contacts?.length || 0} contactos
            {selectedContacts?.length > 0 && (
              <span className="ml-2 text-blue-600">
                ({selectedContacts?.length} seleccionados)
              </span>
            )}
          </div>
          
          <div className="text-xs text-gray-500">
            Actualizado: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactsTable;