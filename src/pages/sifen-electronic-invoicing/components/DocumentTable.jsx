import React, { useState } from 'react';
import { 
  Download, 
  Send, 
  Search, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';
import Button from '../../../components/ui/Button';

const DocumentTable = ({ 
  documents = [], 
  onDownloadKuDE, 
  onSendToSET, 
  onConsultStatus,
  onGenerateXML,
  isLoading = false 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedDocs, setSelectedDocs] = useState([]);

  const getStatusIcon = (estado) => {
    switch (estado) {
      case 'aprobado':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rechazado':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pendiente':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (estado) => {
    switch (estado) {
      case 'aprobado':
        return 'bg-green-100 text-green-800';
      case 'rechazado':
        return 'bg-red-100 text-red-800';
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (estado) => {
    switch (estado) {
      case 'aprobado':
        return 'Aprobado';
      case 'rechazado':
        return 'Rechazado';
      case 'pendiente':
        return 'Pendiente';
      case 'enviado':
        return 'Enviado';
      case 'generado':
        return 'Generado';
      case 'firmado':
        return 'Firmado';
      case 'borrador':
        return 'Borrador';
      default:
        return 'Sin estado';
    }
  };

  const filteredDocuments = documents?.filter(doc => 
    doc?.cdc?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    doc?.receptor_nombre?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    doc?.receptor_ruc?.includes(searchTerm)
  ) || [];

  const sortedDocuments = [...filteredDocuments]?.sort((a, b) => {
    const aValue = a?.[sortField];
    const bValue = b?.[sortField];
    
    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : 1;
    }
    return aValue > bValue ? -1 : 1;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const toggleSelectDoc = (docId) => {
    setSelectedDocs(prev => 
      prev?.includes(docId) 
        ? prev?.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const selectAllDocs = () => {
    if (selectedDocs?.length === sortedDocuments?.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(sortedDocuments?.map(doc => doc?.id));
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-2">
            {[...Array(5)]?.map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Encabezado */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Documentos electrónicos ({sortedDocuments?.length || 0})
          </h3>
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por CDC, nombre del cliente o RUC..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e?.target?.value)}
              />
            </div>
            
            {selectedDocs?.length > 0 && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSendToSET?.(selectedDocs)}
                >
                  <Send className="h-4 w-4 mr-1" />
                  Enviar lote ({selectedDocs?.length})
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedDocs?.length === sortedDocuments?.length && sortedDocuments?.length > 0}
                  onChange={selectAllDocs}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('cdc')}
              >
                CDC
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('receptor_nombre')}
              >
                Cliente
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('total')}
              >
                Monto
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('estado_set')}
              >
                Estado SIFEN
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('created_at')}
              >
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedDocuments?.length > 0 ? (
              sortedDocuments?.map((doc) => (
                <tr key={doc?.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedDocs?.includes(doc?.id)}
                      onChange={() => toggleSelectDoc(doc?.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-mono text-gray-900">
                      {doc?.cdc ? `${doc?.cdc?.slice(0, 12)}...` : 'No generado'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{doc?.receptor_nombre}</div>
                    <div className="text-sm text-gray-500">RUC: {doc?.receptor_ruc}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      ₲ {doc?.total?.toLocaleString('es-PY')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(doc?.estado_set)}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(doc?.estado_set)}`}>
                        {getStatusLabel(doc?.estado_set)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(doc?.created_at)?.toLocaleDateString('es-ES')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {doc?.estado_local === 'borrador' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onGenerateXML?.(doc?.id)}
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {doc?.estado_local === 'generado' && doc?.estado_set === 'pendiente' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onSendToSET?.([doc?.id])}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {doc?.estado_set === 'pendiente' && doc?.nro_proceso && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onConsultStatus?.(doc?.id)}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {doc?.estado_set === 'aprobado' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDownloadKuDE?.(doc?.id)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center">
                  <div className="text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg">No hay documentos electrónicos</p>
                    <p className="text-sm">Crea tu primera factura electrónica para comenzar</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DocumentTable;
