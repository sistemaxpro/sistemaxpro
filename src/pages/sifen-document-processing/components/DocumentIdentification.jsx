import React from 'react';
import { FileText, Hash, User, Calendar } from 'lucide-react';

const DocumentIdentification = ({ 
  document, 
  isLoading = false 
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-20 bg-gray-100 rounded"></div>
            <div className="h-20 bg-gray-100 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No document selected</p>
        </div>
      </div>
    );
  }

  const getStageColor = (stage) => {
    switch (stage) {
      case 'xml_generated':
        return 'bg-blue-100 text-blue-800';
      case 'digitally_signed':
        return 'bg-purple-100 text-purple-800';
      case 'sent_to_set':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageLabel = (stage) => {
    switch (stage) {
      case 'xml_generated':
        return 'XML Generated';
      case 'digitally_signed':
        return 'Digitally Signed';
      case 'sent_to_set':
        return 'Sent to SET';
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Draft';
    }
  };

  const processingStages = [
    { id: 'draft', label: 'Draft', completed: true },
    { id: 'xml_generated', label: 'XML Generated', completed: document?.xml_generado },
    { id: 'digitally_signed', label: 'Digitally Signed', completed: document?.estado_local === 'firmado' },
    { id: 'sent_to_set', label: 'Sent to SET', completed: document?.estado_local === 'enviado' },
    { id: 'approved', label: 'SET Approved', completed: document?.estado_set === 'aprobado' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Document Identification
        </h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStageColor(document?.estado_local)}`}>
          {getStageLabel(document?.estado_local)}
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Details */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Hash className="h-5 w-5 text-gray-500" />
            <div>
              <div className="text-sm font-medium text-gray-700">CDC</div>
              <div className="text-lg font-mono text-gray-900">
                {document?.cdc || 'Not generated'}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <FileText className="h-5 w-5 text-gray-500" />
            <div>
              <div className="text-sm font-medium text-gray-700">Invoice Number</div>
              <div className="text-lg text-gray-900">
                {document?.json_origen?.numero || 'N/A'}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <User className="h-5 w-5 text-gray-500" />
            <div>
              <div className="text-sm font-medium text-gray-700">Client</div>
              <div className="text-lg text-gray-900">{document?.receptor_nombre}</div>
              <div className="text-sm text-gray-500">RUC: {document?.receptor_ruc}</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Calendar className="h-5 w-5 text-gray-500" />
            <div>
              <div className="text-sm font-medium text-gray-700">Issue Date</div>
              <div className="text-lg text-gray-900">
                {new Date(document?.fecha_emision)?.toLocaleDateString('es-PY')}
              </div>
            </div>
          </div>
        </div>

        {/* Processing Stage Progress */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Processing Progress</h3>
          
          <div className="space-y-3">
            {processingStages?.map((stage, index) => (
              <div key={stage?.id} className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  stage?.completed 
                    ? 'bg-green-500' 
                    : index === processingStages?.findIndex(s => !s?.completed)
                    ? 'bg-blue-500' :'bg-gray-300'
                }`}>
                  {stage?.completed && (
                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className={`flex-1 ${stage?.completed ? 'text-gray-900' : 'text-gray-500'}`}>
                  <div className={`text-sm ${stage?.completed ? 'font-medium' : ''}`}>
                    {stage?.label}
                  </div>
                </div>
                {index < processingStages?.length - 1 && (
                  <div className={`w-px h-6 ml-2 ${stage?.completed ? 'bg-green-300' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Current Process Information */}
          {document?.nro_proceso && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="text-sm font-medium text-blue-800">SET Process Number</div>
              <div className="text-lg font-mono text-blue-900">{document?.nro_proceso}</div>
            </div>
          )}

          {/* Error Information */}
          {document?.estado_set === 'rechazado' && document?.respuesta_set?.error && (
            <div className="mt-6 p-4 bg-red-50 rounded-lg">
              <div className="text-sm font-medium text-red-800">Rejection Reason</div>
              <div className="text-sm text-red-700 mt-1">
                {document?.respuesta_set?.error}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentIdentification;