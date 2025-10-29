import React, { useState } from 'react';
import { 
  PhoneIcon,
  EnvelopeIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import contactService from '../../../services/contactService';

const ContactKardex = ({ 
  interactions = [], 
  contactId, 
  onInteractionUpdate 
}) => {
  const [filter, setFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [editingInteraction, setEditingInteraction] = useState(null);
  const [loading, setLoading] = useState(false);

  const interactionTypes = {
    call: { icon: PhoneIcon, label: 'Llamada', color: 'text-blue-600 bg-blue-50' },
    email: { icon: EnvelopeIcon, label: 'Email', color: 'text-green-600 bg-green-50' },
    meeting: { icon: CalendarDaysIcon, label: 'Reunión', color: 'text-purple-600 bg-purple-50' },
    note: { icon: DocumentTextIcon, label: 'Nota', color: 'text-yellow-600 bg-yellow-50' },
    task: { icon: ClockIcon, label: 'Tarea', color: 'text-orange-600 bg-orange-50' },
    document: { icon: DocumentTextIcon, label: 'Documento', color: 'text-indigo-600 bg-indigo-50' },
    social_media: { icon: UserGroupIcon, label: 'Redes Sociales', color: 'text-pink-600 bg-pink-50' }
  };

  const statusConfig = {
    scheduled: { icon: ClockIcon, label: 'Programada', color: 'text-yellow-600' },
    completed: { icon: CheckCircleIcon, label: 'Completada', color: 'text-green-600' },
    cancelled: { icon: XCircleIcon, label: 'Cancelada', color: 'text-red-600' },
    pending: { icon: ClockIcon, label: 'Pendiente', color: 'text-orange-600' }
  };

  const filterOptions = [
    { value: 'all', label: 'Todas las interacciones' },
    { value: 'call', label: 'Llamadas' },
    { value: 'email', label: 'Emails' },
    { value: 'meeting', label: 'Reuniones' },
    { value: 'note', label: 'Notas' },
    { value: 'task', label: 'Tareas' },
    { value: 'completed', label: 'Completadas' },
    { value: 'pending', label: 'Pendientes' }
  ];

  // Filter and sort interactions
  const filteredInteractions = interactions
    ?.filter(interaction => {
      if (filter === 'all') return true;
      if (filter === 'completed' || filter === 'pending') {
        return interaction?.interaction_status === filter;
      }
      return interaction?.interaction_type === filter;
    })
    ?.sort((a, b) => {
      const dateA = new Date(a?.created_at);
      const dateB = new Date(b?.created_at);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm', { locale: es });
    } catch {
      return 'Fecha inválida';
    }
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'dd/MM/yy', { locale: es });
    } catch {
      return 'N/A';
    }
  };

  const handleDeleteInteraction = async (interactionId) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta interacción?')) {
      return;
    }

    try {
      setLoading(true);
      const { error } = await contactService?.deleteInteraction(interactionId);
      
      if (error) {
        alert('Error al eliminar interacción: ' + error?.message);
        return;
      }

      await onInteractionUpdate?.();
    } catch (err) {
      alert('Error inesperado al eliminar interacción');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInteractionStatus = async (interactionId, newStatus) => {
    try {
      setLoading(true);
      const updates = { 
        interaction_status: newStatus,
        completed_at: newStatus === 'completed' ? new Date()?.toISOString() : null
      };

      const { error } = await contactService?.updateInteraction(interactionId, updates);
      
      if (error) {
        alert('Error al actualizar interacción: ' + error?.message);
        return;
      }

      await onInteractionUpdate?.();
    } catch (err) {
      alert('Error inesperado al actualizar interacción');
    } finally {
      setLoading(false);
    }
  };

  const getInteractionIcon = (type) => {
    const config = interactionTypes?.[type] || interactionTypes?.note;
    const IconComponent = config?.icon;
    return (
      <div className={`p-2 rounded-lg ${config?.color}`}>
        <IconComponent className="h-5 w-5" />
      </div>
    );
  };

  const getStatusIcon = (status) => {
    const config = statusConfig?.[status] || statusConfig?.pending;
    const IconComponent = config?.icon;
    return <IconComponent className={`h-4 w-4 ${config?.color}`} />;
  };

  if (!interactions?.length) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <CalendarDaysIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Sin Interacciones</h3>
        <p className="text-gray-600 mb-6">
          No hay interacciones registradas para este contacto. Comience creando la primera interacción.
        </p>
        <button
          onClick={() => {
            // This would be handled by the parent component
            const event = new CustomEvent('openInteractionForm');
            window.dispatchEvent(event);
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Nueva Interacción
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header with Filters */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              Kardex de Interacciones
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Historial completo de todas las interacciones
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Filter */}
            <select
              value={filter}
              onChange={(e) => setFilter(e?.target?.value)}
              className="block w-48 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              {filterOptions?.map((option) => (
                <option key={option?.value} value={option?.value}>
                  {option?.label}
                </option>
              ))}
            </select>

            {/* Sort Order */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e?.target?.value)}
              className="block w-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="desc">Más reciente</option>
              <option value="asc">Más antiguo</option>
            </select>
          </div>
        </div>
      </div>
      {/* Interactions Timeline */}
      <div className="px-6 py-4">
        {filteredInteractions?.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No hay interacciones que coincidan con los filtros seleccionados.</p>
          </div>
        ) : (
          <div className="flow-root">
            <ul className="-mb-8">
              {filteredInteractions?.map((interaction, index) => {
                const isLast = index === filteredInteractions?.length - 1;
                const typeConfig = interactionTypes?.[interaction?.interaction_type] || interactionTypes?.note;
                
                return (
                  <li key={interaction?.id}>
                    <div className="relative pb-8">
                      {!isLast && (
                        <span 
                          className="absolute top-10 left-5 -ml-px h-full w-0.5 bg-gray-200" 
                          aria-hidden="true" 
                        />
                      )}
                      
                      <div className="relative flex space-x-3">
                        {/* Icon */}
                        <div className="flex-shrink-0">
                          {getInteractionIcon(interaction?.interaction_type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="bg-gray-50 rounded-lg p-4">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <h4 className="text-sm font-medium text-gray-900">
                                    {interaction?.subject}
                                  </h4>
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${typeConfig?.color}`}>
                                    {typeConfig?.label}
                                  </span>
                                  <div className="flex items-center space-x-1">
                                    {getStatusIcon(interaction?.interaction_status)}
                                    <span className="text-xs text-gray-500">
                                      {statusConfig?.[interaction?.interaction_status]?.label}
                                    </span>
                                  </div>
                                </div>
                                
                                <p className="text-sm text-gray-700 mb-3">
                                  {interaction?.description}
                                </p>

                                {/* Metadata */}
                                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                  <span>
                                    Creado: {formatDate(interaction?.created_at)}
                                  </span>
                                  
                                  {interaction?.completed_at && (
                                    <span>
                                      Completado: {formatDate(interaction?.completed_at)}
                                    </span>
                                  )}
                                  
                                  {interaction?.scheduled_at && (
                                    <span>
                                      Programado: {formatDate(interaction?.scheduled_at)}
                                    </span>
                                  )}
                                  
                                  {interaction?.duration_minutes && (
                                    <span>
                                      Duración: {interaction?.duration_minutes} min
                                    </span>
                                  )}

                                  {interaction?.user?.full_name && (
                                    <span>
                                      Por: {interaction?.user?.full_name}
                                    </span>
                                  )}
                                </div>

                                {/* Outcome */}
                                {interaction?.outcome && (
                                  <div className="mt-3 p-3 bg-blue-50 rounded-md">
                                    <h5 className="text-xs font-medium text-blue-900 mb-1">Resultado:</h5>
                                    <p className="text-sm text-blue-800">{interaction?.outcome}</p>
                                  </div>
                                )}

                                {/* Follow-up */}
                                {interaction?.follow_up_required && interaction?.follow_up_date && (
                                  <div className="mt-3 p-3 bg-yellow-50 rounded-md">
                                    <h5 className="text-xs font-medium text-yellow-900 mb-1">Seguimiento requerido:</h5>
                                    <p className="text-sm text-yellow-800">
                                      {formatDate(interaction?.follow_up_date)}
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex items-center space-x-2 ml-4">
                                {interaction?.interaction_status === 'scheduled' && (
                                  <button
                                    onClick={() => handleUpdateInteractionStatus(interaction?.id, 'completed')}
                                    disabled={loading}
                                    className="text-green-600 hover:text-green-900 p-1 rounded-full hover:bg-green-50"
                                    title="Marcar como completada"
                                  >
                                    <CheckCircleIcon className="h-4 w-4" />
                                  </button>
                                )}

                                <button
                                  onClick={() => setEditingInteraction(interaction)}
                                  className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50"
                                  title="Editar"
                                >
                                  <PencilIcon className="h-4 w-4" />
                                </button>
                                
                                <button
                                  onClick={() => handleDeleteInteraction(interaction?.id)}
                                  disabled={loading}
                                  className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                                  title="Eliminar"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      {/* Footer Summary */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            {filteredInteractions?.length} de {interactions?.length} interacciones
          </span>
          <span>
            Última actualización: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ContactKardex;