import React from 'react';
import { Building2, Mail, Phone, MapPin, CreditCard, Download, Eye, Calendar } from 'lucide-react';

const ContactHeader = ({ contact, summary, onExport }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0
    })?.format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    return new Date(dateString)?.toLocaleDateString('es-PY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getContactTypeColor = (type) => {
    const colors = {
      client: 'bg-green-100 text-green-800',
      supplier: 'bg-blue-100 text-blue-800',
      prospect: 'bg-yellow-100 text-yellow-800',
      partner: 'bg-purple-100 text-purple-800',
      employee: 'bg-gray-100 text-gray-800'
    };
    return colors?.[type] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-red-100 text-red-800',
      archived: 'bg-yellow-100 text-yellow-800'
    };
    return colors?.[status] || 'bg-gray-100 text-gray-800';
  };

  const getRelationshipScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
        {/* Contact Information */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {contact?.first_name} {contact?.last_name}
              </h1>
              <p className="text-lg text-gray-600 mt-1">{contact?.position}</p>
              {contact?.company_name && (
                <div className="flex items-center gap-2 mt-2">
                  <Building2 className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-700 font-medium">{contact?.company_name}</span>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getContactTypeColor(contact?.contact_type)}`}>
                {contact?.contact_type === 'client' ? 'Cliente' :
                 contact?.contact_type === 'supplier' ? 'Proveedor' :
                 contact?.contact_type === 'prospect' ? 'Prospecto' :
                 contact?.contact_type === 'partner' ? 'Socio' : 'Empleado'}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(contact?.status)}`}>
                {contact?.status === 'active' ? 'Activo' :
                 contact?.status === 'inactive' ? 'Inactivo' :
                 contact?.status === 'suspended' ? 'Suspendido' : 'Archivado'}
              </span>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {contact?.email && (
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="h-4 w-4" />
                <a href={`mailto:${contact?.email}`} className="hover:text-blue-600 transition-colors">
                  {contact?.email}
                </a>
              </div>
            )}
            
            {contact?.phone && (
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="h-4 w-4" />
                <a href={`tel:${contact?.phone}`} className="hover:text-blue-600 transition-colors">
                  {contact?.phone}
                </a>
              </div>
            )}
            
            {(contact?.address_line_1 || contact?.city) && (
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="h-4 w-4" />
                <span>
                  {contact?.address_line_1 && `${contact?.address_line_1}, `}
                  {contact?.city}
                </span>
              </div>
            )}
            
            {contact?.tax_id && (
              <div className="flex items-center gap-2 text-gray-600">
                <CreditCard className="h-4 w-4" />
                <span>{contact?.tax_id}</span>
              </div>
            )}
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">
                {formatCurrency(summary?.metrics?.currentBalance)}
              </div>
              <div className="text-sm text-blue-600 font-medium">Saldo Actual</div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">
                {summary?.metrics?.totalTransactions || 0}
              </div>
              <div className="text-sm text-green-600 font-medium">Transacciones</div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className={`text-2xl font-bold ${getRelationshipScoreColor(summary?.metrics?.relationshipScore)}`}>
                {summary?.metrics?.relationshipScore || 0}%
              </div>
              <div className="text-sm text-purple-600 font-medium">Relación</div>
            </div>
            
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-700">
                {formatCurrency(summary?.metrics?.pendingAmount)}
              </div>
              <div className="text-sm text-orange-600 font-medium">Pendiente</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onExport}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Exportar Kardex
          </button>
          
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Ver Perfil Completo
          </button>
          
          {summary?.metrics?.lastActivityDate && (
            <div className="text-xs text-gray-500 flex items-center gap-1 mt-2">
              <Calendar className="h-3 w-3" />
              Última actividad: {formatDate(summary?.metrics?.lastActivityDate)}
            </div>
          )}
        </div>
      </div>
      {/* Additional Info Bar */}
      {contact?.notes && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Notas:</h4>
          <p className="text-sm text-gray-600">{contact?.notes}</p>
        </div>
      )}
    </div>
  );
};

export default ContactHeader;
