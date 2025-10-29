import React from 'react';
import { BuildingOfficeIcon, EnvelopeIcon, PhoneIcon, MapPinIcon, StarIcon, ClockIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const ContactHeader = ({ 
  contact, 
  stats = null, 
  onUpdate 
}) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800', label: 'Activo' },
      inactive: { color: 'bg-gray-100 text-gray-800', label: 'Inactivo' },
      archived: { color: 'bg-red-100 text-red-800', label: 'Archivado' }
    };

    const config = statusConfig?.[status] || statusConfig?.active;
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config?.color}`}>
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
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  const getPriorityStars = (priority) => {
    const stars = [];
    const maxStars = 3;
    const filledStars = 4 - priority; // Priority 1 = 3 stars, Priority 3 = 1 star

    for (let i = 0; i < maxStars; i++) {
      stars?.push(
        <StarIcon
          key={i}
          className={`h-4 w-4 ${
            i < filledStars ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Nunca';
    try {
      return format(new Date(dateString), 'dd MMM yyyy', { locale: es });
    } catch {
      return 'Fecha inválida';
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0
    })?.format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
        {/* Main Contact Info */}
        <div className="flex-1">
          <div className="flex items-start space-x-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {contact?.first_name?.charAt(0)?.toUpperCase()}{contact?.last_name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Contact Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 truncate">
                  {contact?.full_name}
                </h1>
                <div className="flex items-center space-x-1">
                  {getPriorityStars(contact?.priority)}
                </div>
              </div>

              {contact?.company_name && (
                <div className="flex items-center text-gray-600 mb-2">
                  <BuildingOfficeIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{contact?.company_name}</span>
                  {contact?.job_title && (
                    <span className="mx-2 text-gray-400">•</span>
                  )}
                  {contact?.job_title && (
                    <span className="truncate">{contact?.job_title}</span>
                  )}
                </div>
              )}

              {/* Contact Methods */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                {contact?.email && (
                  <div className="flex items-center">
                    <EnvelopeIcon className="h-4 w-4 mr-1" />
                    <a 
                      href={`mailto:${contact?.email}`}
                      className="text-blue-600 hover:text-blue-800 truncate max-w-xs"
                    >
                      {contact?.email}
                    </a>
                  </div>
                )}
                
                {contact?.phone && (
                  <div className="flex items-center">
                    <PhoneIcon className="h-4 w-4 mr-1" />
                    <a 
                      href={`tel:${contact?.phone}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {contact?.phone}
                    </a>
                  </div>
                )}

                {(contact?.city || contact?.country) && (
                  <div className="flex items-center">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    <span>
                      {contact?.city && contact?.country ? 
                        `${contact?.city}, ${contact?.country}` : 
                        contact?.city || contact?.country
                      }
                    </span>
                  </div>
                )}
              </div>

              {/* Status and Type */}
              <div className="flex items-center space-x-3 mt-3">
                {getStatusBadge(contact?.status)}
                {getTypeBadge(contact?.contact_type)}
                
                {contact?.source && (
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                    Fuente: {contact?.source}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats and Quick Actions */}
        <div className="mt-6 lg:mt-0 lg:ml-6 lg:flex-shrink-0">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 lg:min-w-[200px]">
            {/* Interaction Stats */}
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {stats?.total_interactions || 0}
              </div>
              <div className="text-sm text-blue-700">Interacciones</div>
            </div>

            {/* Last Interaction */}
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <ClockIcon className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-900">
                Última interacción
              </div>
              <div className="text-xs text-green-700 mt-1">
                {formatDate(contact?.last_interaction_date)}
              </div>
            </div>

            {/* Financial Info (if applicable) */}
            {(contact?.contact_type === 'client' || contact?.contact_type === 'supplier') && (
              <>
                {contact?.credit_limit && (
                  <div className="bg-yellow-50 rounded-lg p-4 text-center lg:col-span-1">
                    <div className="text-sm font-medium text-yellow-900 mb-1">
                      Límite de Crédito
                    </div>
                    <div className="text-lg font-bold text-yellow-800">
                      {formatCurrency(contact?.credit_limit)}
                    </div>
                  </div>
                )}

                {contact?.payment_terms && (
                  <div className="bg-purple-50 rounded-lg p-4 text-center lg:col-span-1">
                    <div className="text-sm font-medium text-purple-900 mb-1">
                      Términos de Pago
                    </div>
                    <div className="text-lg font-bold text-purple-800">
                      {contact?.payment_terms} días
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Next Follow-up */}
            {contact?.next_followup_date && (
              <div className="bg-orange-50 rounded-lg p-4 text-center lg:col-span-1">
                <div className="text-sm font-medium text-orange-900 mb-1">
                  Próximo Seguimiento
                </div>
                <div className="text-sm font-bold text-orange-800">
                  {formatDate(contact?.next_followup_date)}
                </div>
              </div>
            )}

            {/* Pending Tasks */}
            {stats?.pending_tasks > 0 && (
              <div className="bg-red-50 rounded-lg p-4 text-center lg:col-span-1">
                <div className="text-sm font-medium text-red-900 mb-1">
                  Tareas Pendientes
                </div>
                <div className="text-xl font-bold text-red-800">
                  {stats?.pending_tasks}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Info Bar */}
      {(contact?.tags?.length > 0 || contact?.notes) && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          {/* Tags */}
          {contact?.tags?.length > 0 && (
            <div className="mb-3">
              <div className="flex flex-wrap gap-2">
                {contact?.tags?.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes Preview */}
          {contact?.notes && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Notas: </span>
              <span className="line-clamp-2">
                {contact?.notes?.length > 150 ? 
                  `${contact?.notes?.substring(0, 150)}...` : 
                  contact?.notes
                }
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ContactHeader;