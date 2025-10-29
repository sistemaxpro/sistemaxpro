import React from 'react';
import { 
  FileText, 
  Shield, 
  Send, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  User,
  Calendar
} from 'lucide-react';
import Icon from '../../../components/AppIcon';


const ProcessingTimeline = ({ 
  document,
  processingEvents = [],
  isLoading = false 
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[...Array(4)]?.map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 h-4 bg-gray-100 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default timeline events based on document status
  const defaultEvents = [
    {
      id: 'created',
      type: 'creation',
      title: 'Document Created',
      description: 'Invoice data received and validated',
      timestamp: document?.created_at,
      status: 'completed',
      user: 'System',
      icon: FileText
    },
    {
      id: 'xml_generated',
      type: 'generation',
      title: 'XML Generated',
      description: 'Electronic document structure created',
      timestamp: document?.xml_generado ? document?.updated_at : null,
      status: document?.xml_generado ? 'completed' : 'pending',
      user: 'System',
      icon: FileText
    },
    {
      id: 'digital_signature',
      type: 'signature',
      title: 'Digital Signature Applied',
      description: 'Document signed with digital certificate',
      timestamp: document?.estado_local === 'firmado' ? document?.updated_at : null,
      status: document?.estado_local === 'firmado' ? 'completed' : 'pending',
      user: 'Certificate Authority',
      icon: Shield
    },
    {
      id: 'sent_to_set',
      type: 'transmission',
      title: 'Sent to SET',
      description: 'Document transmitted to SIFEN system',
      timestamp: document?.estado_local === 'enviado' ? document?.updated_at : null,
      status: document?.estado_local === 'enviado' ? 'completed' : 'pending',
      user: 'SIFEN Gateway',
      icon: Send,
      processNumber: document?.nro_proceso
    },
    {
      id: 'set_response',
      type: 'response',
      title: 'SET Response',
      description: document?.estado_set === 'aprobado' ?'Document approved by SET' 
        : document?.estado_set === 'rechazado' ?'Document rejected by SET' :'Awaiting SET response',
      timestamp: document?.estado_set !== 'pendiente' ? document?.updated_at : null,
      status: document?.estado_set === 'aprobado' ?'completed' 
        : document?.estado_set === 'rechazado' ?'failed' :'pending',
      user: 'SET (SIFEN)',
      icon: document?.estado_set === 'aprobado' 
        ? CheckCircle 
        : document?.estado_set === 'rechazado' 
        ? XCircle
        : Clock,
      error: document?.estado_set === 'rechazado' ? document?.respuesta_set?.error : null
    }
  ];

  // Merge with any additional processing events
  const allEvents = [...defaultEvents, ...processingEvents]?.sort((a, b) => {
    if (!a?.timestamp && !b?.timestamp) return 0;
    if (!a?.timestamp) return 1;
    if (!b?.timestamp) return -1;
    return new Date(a.timestamp) - new Date(b.timestamp);
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500 border-green-500';
      case 'failed':
        return 'bg-red-500 border-red-500';
      case 'in-progress':
        return 'bg-blue-500 border-blue-500';
      case 'pending':
        return 'bg-gray-300 border-gray-300';
      default:
        return 'bg-gray-300 border-gray-300';
    }
  };

  const getStatusTextColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-800';
      case 'failed':
        return 'text-red-800';
      case 'in-progress':
        return 'text-blue-800';
      case 'pending':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return null;
    return new Date(timestamp)?.toLocaleString('es-PY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          Processing Timeline
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Chronological events with timestamps, user actions, and system responses
        </p>
      </div>
      <div className="p-6">
        {/* Timeline */}
        <div className="flow-root">
          <ul className="-mb-8">
            {allEvents?.map((event, eventIdx) => {
              const Icon = event?.icon;
              return (
                <li key={event?.id}>
                  <div className="relative pb-8">
                    {eventIdx !== allEvents?.length - 1 ? (
                      <span 
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" 
                        aria-hidden="true" 
                      />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`h-8 w-8 rounded-full border-2 flex items-center justify-center ring-8 ring-white ${getStatusColor(event?.status)}`}>
                          <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {event?.title}
                            </p>
                            <p className="text-sm text-gray-500">
                              {event?.description}
                            </p>
                          </div>
                          <div className="text-right text-xs text-gray-500">
                            {event?.timestamp ? (
                              <div className="space-y-1">
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>{formatTimestamp(event?.timestamp)}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <User className="h-3 w-3" />
                                  <span>{event?.user}</span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400">Pending</span>
                            )}
                          </div>
                        </div>

                        {/* Additional Details */}
                        {event?.processNumber && (
                          <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                            <span className="font-medium text-blue-800">Process Number:</span>
                            <span className="ml-1 font-mono text-blue-900">{event?.processNumber}</span>
                          </div>
                        )}

                        {event?.error && (
                          <div className="mt-2 p-2 bg-red-50 rounded text-xs">
                            <div className="flex items-center space-x-1">
                              <AlertTriangle className="h-3 w-3 text-red-600" />
                              <span className="font-medium text-red-800">Error Details:</span>
                            </div>
                            <p className="mt-1 text-red-700">{event?.error}</p>
                          </div>
                        )}

                        {/* Status Badge */}
                        <div className="mt-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            event?.status === 'completed' 
                              ? 'bg-green-100 text-green-800'
                              : event?.status === 'failed' ?'bg-red-100 text-red-800'
                              : event?.status === 'in-progress' ?'bg-blue-100 text-blue-800' :'bg-gray-100 text-gray-800'
                          }`}>
                            {event?.status?.charAt(0)?.toUpperCase() + event?.status?.slice(1)?.replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Summary */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {allEvents?.filter(e => e?.status === 'completed')?.length}
              </div>
              <div className="text-sm text-green-800">Completed Steps</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {allEvents?.filter(e => e?.status === 'in-progress')?.length}
              </div>
              <div className="text-sm text-blue-800">In Progress</div>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">
                {allEvents?.filter(e => e?.status === 'pending')?.length}
              </div>
              <div className="text-sm text-gray-800">Pending</div>
            </div>
          </div>
        </div>

        {/* Audit Trail Info */}
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-yellow-800">
                Audit Trail Maintenance
              </h4>
              <p className="text-sm text-yellow-700">
                All timeline events are automatically logged for compliance and regulatory audit requirements. 
                This includes user actions, system responses, and transaction timestamps.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingTimeline;