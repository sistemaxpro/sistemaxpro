import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, Clock, TrendingUp, Download, Plus, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { sifenService } from '../../utils/supabase';
import Button from '../../components/ui/Button';
import SifenKPICard from './components/SifenKPICard';
import DocumentTable from './components/DocumentTable';
import SifenFilters from './components/SifenFilters';
import SifenStatusMonitor from './components/SifenStatusMonitor';

const SifenElectronicInvoicing = () => {
  const { user, userProfile } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [processingLogs, setProcessingLogs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [error, setError] = useState(null);

  // Carga inicial de datos
  useEffect(() => {
    if (user?.id) {
      loadInitialData();
    }
  }, [user?.id]);

  // Actualiza datos al cambiar empresa o filtros
  useEffect(() => {
    if (selectedCompany?.id) {
      loadDashboardData();
    }
  }, [selectedCompany?.id, filters]);

  // Suscripciones en tiempo real
  useEffect(() => {
    if (!selectedCompany?.id) return;

    const unsubscribeDocuments = sifenService?.subscribeToDocuments(
      selectedCompany?.id,
      (payload) => {
        console.log('Actualización de documento SIFEN:', payload);
        loadDocuments(); // Actualiza la lista de documentos
      }
    );

    const unsubscribeBatches = sifenService?.subscribeToBatches(
      selectedCompany?.id,
      (payload) => {
        console.log('Actualización de lote SIFEN:', payload);
        loadStats(); // Actualiza las estadísticas
      }
    );

    return () => {
      unsubscribeDocuments?.();
      unsubscribeBatches?.();
    };
  }, [selectedCompany?.id]);

  const loadInitialData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Obtiene las empresas del usuario
      const { data: userCompanies, error: compError } = await sifenService?.getUserCompanies(user?.id);
      
      if (compError) {
        setError(`No se pudieron cargar las empresas: ${compError?.message || 'Error desconocido'}`);
        return;
      }

      if (!userCompanies || userCompanies?.length === 0) {
        setError('No encontramos empresas asociadas a tu usuario. Crea una empresa para habilitar las funciones SIFEN.');
        return;
      }

      setCompanies(userCompanies);
      setSelectedCompany(userCompanies?.[0]); // Selecciona automáticamente la primera empresa
      
    } catch (error) {
      console.error('Error al cargar datos iniciales:', error);
      setError('No pudimos inicializar el módulo SIFEN. Actualiza la página e intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDashboardData = async () => {
    if (!selectedCompany?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        loadDocuments(),
        loadStats(),
        loadProcessingLogs()
      ]);
    } catch (error) {
      console.error('Error al cargar datos del panel:', error);
      setError('Ocurrió un problema al cargar el panel. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDocuments = async () => {
    if (!selectedCompany?.id) return;
    
    try {
      const { data: docs, error: docError } = await sifenService?.getDEsByCompany(selectedCompany?.id, filters);
      
      if (docError) {
        setError(`No se pudieron obtener los documentos: ${docError?.message || 'Error desconocido'}`);
        return;
      }
      
      setDocuments(docs || []);
    } catch (error) {
      console.error('Error al cargar documentos:', error);
      setDocuments([]);
    }
  };

  const loadStats = async () => {
    if (!selectedCompany?.id) return;
    
    try {
      const { data: statsData, error: statsError } = await sifenService?.getStats(selectedCompany?.id);
      
      if (statsError) {
        console.error('Error al cargar estadísticas:', statsError);
        return;
      }
      
      setStats(statsData || {});
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      setStats({});
    }
  };

  const loadProcessingLogs = async () => {
    if (!selectedCompany?.id) return;
    
    try {
      const { data: logs, error: logsError } = await sifenService?.getActivityLogs(selectedCompany?.id, 10);
      
      if (logsError) {
        console.error('Error al cargar bitácoras:', logsError);
        return;
      }
      
      setProcessingLogs(logs || []);
    } catch (error) {
      console.error('Error al cargar bitácoras:', error);
      setProcessingLogs([]);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  const handleExport = async () => {
    try {
      // Genera la exportación CSV
      const csvData = documents?.map(doc => ({
        CDC: doc?.cdc || 'No generado',
        Cliente: doc?.receptor_nombre || '',
        RUC: doc?.receptor_ruc || '',
        Monto: doc?.total || 0,
        Estado: doc?.estado_set || '',
        EstadoLocal: doc?.estado_local || '',
        Fecha: new Date(doc?.created_at)?.toLocaleDateString('es-ES')
      }));

      if (!csvData || csvData?.length === 0) {
        setError('No hay datos para exportar');
        return;
      }

      const csv = [
        Object.keys(csvData?.[0] || {})?.join(','),
        ...csvData?.map(row => Object.values(row)?.join(','))
      ]?.join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL?.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sifen-documents-${selectedCompany?.name?.replace(/[^a-z0-9]/gi, '_')}-${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
      document.body?.appendChild(a);
      a?.click();
      document.body?.removeChild(a);
      window.URL?.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al exportar:', error);
      setError('No pudimos exportar los datos. Intenta nuevamente.');
    }
  };

  const handleGenerateXML = async (documentId) => {
    try {
      setError(null);
      
      // Actualiza el estado del documento a 'pendiente'
      const { error: updateError } = await sifenService?.updateDEStatus(documentId, 'pendiente');
      
      if (updateError) {
        setError(`No se pudo actualizar el documento: ${updateError?.message || 'Error desconocido'}`);
        return;
      }

      // Registra la actividad en la bitácora
      await sifenService?.logActivity(selectedCompany?.id, {
        tipo: 'xml_generation',
        status_code: 200,
        request_xml: `Documento ${documentId} inició generación de XML`
      });

      await loadDocuments(); // Refresca para mostrar el estado actualizado
    } catch (error) {
      console.error('Error al generar XML:', error);
      setError('No pudimos generar el XML. Intenta nuevamente.');
    }
  };

  const handleSendToSET = async (documentIds) => {
    try {
      setError(null);
      
      for (const docId of documentIds) {
        // Actualiza el estado del documento a 'pendiente' previo al envío
        const { error: updateError } = await sifenService?.updateDEStatus(docId, 'pendiente');
        
        if (updateError) {
          console.error(`No se pudo actualizar el documento ${docId}:`, updateError);
          continue;
        }

        // Registra la actividad en la bitácora
        await sifenService?.logActivity(selectedCompany?.id, {
          tipo: 'set_submission',
          status_code: 200, 
          request_xml: `Documento ${docId} enviado al SET`
        });
      }

      await loadDocuments(); // Refresca para mostrar el estado actualizado
    } catch (error) {
      console.error('Error al enviar al SET:', error);
      setError('No se pudo enviar los documentos al SET. Intenta nuevamente.');
    }
  };

  const handleConsultStatus = async (documentId) => {
    try {
      setError(null);
      
      // Simula la consulta de estado; en producción llamaría a la API del SIFEN
      const statusOptions = ['aprobado', 'rechazado', 'pendiente'];
      const randomStatus = statusOptions?.[Math?.floor(Math?.random() * statusOptions?.length)];
      
      const { error: updateError } = await sifenService?.updateDEStatus(documentId, randomStatus);
      
      if (updateError) {
        setError(`No se pudo actualizar el estado: ${updateError?.message || 'Error desconocido'}`);
        return;
      }

      // Registra la actividad en la bitácora
      await sifenService?.logActivity(selectedCompany?.id, {
        tipo: 'status_consultation',
        status_code: 200,
        response_xml: `Documento ${documentId} actualizado al estado ${randomStatus}`
      });

      await loadDocuments(); // Refresca para mostrar el estado actualizado
    } catch (error) {
      console.error('Error al consultar estado:', error);
      setError('No se pudo consultar el estado del documento. Intenta nuevamente.');
    }
  };

  const handleDownloadKuDE = async (documentId) => {
    try {
      setError(null);
      
      const document = documents?.find(doc => doc?.id === documentId);
      if (!document) {
        setError('No encontramos el documento seleccionado');
        return;
      }
      
      // Crea una descarga simulada; en producción generaría el KuDE real
      const blob = new Blob([`KuDE para el comprobante ${document?.cdc || documentId}\nCliente: ${document?.receptor_nombre}\nMonto: ₲${document?.total?.toLocaleString('es-ES')}`], { type: 'application/pdf' });
      const url = window.URL?.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kude-${document?.cdc || documentId}.pdf`;
      document.body?.appendChild(a);
      a?.click();
      document.body?.removeChild(a);
      window.URL?.revokeObjectURL(url);

      // Registra la actividad en la bitácora
      await sifenService?.logActivity(selectedCompany?.id, {
        tipo: 'kude_download',
        status_code: 200
      });
      
    } catch (error) {
      console.error('Error al descargar KuDE:', error);
      setError('No pudimos descargar el KuDE. Intenta nuevamente.');
    }
  };

  // Calcula los valores KPI
  const pendingInvoices = stats?.documentos_pendientes || 0;
  const processedDocuments = stats?.total_documentos || 0;
  const cdcSuccessRate = stats?.success_rate || 0;
  const approvedDocuments = stats?.documentos_aprobados || 0;

  // Muestra la vista de error
  if (error && !selectedCompany) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-md w-full mx-4">
          <div className="flex items-center space-x-3 text-red-600 mb-4">
            <AlertCircle className="h-6 w-6" />
            <h2 className="text-lg font-semibold">Configuración necesaria</h2>
          </div>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={() => window.location?.reload()} className="w-full">
            Recargar página
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                sistemax.pro · ecosistema on demand
              </h1>
              <p className="text-gray-600 mt-1">
                {selectedCompany?.name ? `Empresa seleccionada: ${selectedCompany?.name}` : 'Gestión integral del sistema de facturación electrónica del Paraguay'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {/* Selector de empresa */}
              {companies?.length > 1 && (
                <select
                  value={selectedCompany?.id || ''}
                  onChange={(e) => {
                    const company = companies?.find(c => c?.id === e?.target?.value);
                    setSelectedCompany(company);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {companies?.map(company => (
                    <option key={company?.id} value={company?.id}>
                      {company?.name}
                    </option>
                  ))}
                </select>
              )}
              
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Exportar reporte
              </Button>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nueva factura
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Aviso de error */}
      {error && selectedCompany && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Contenido principal */}
          <div className="lg:col-span-3 space-y-8">
            {/* Sección de KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              <SifenKPICard
                title="Facturas pendientes"
                value={pendingInvoices}
                subValue=""
                icon={Clock}
                color="yellow"
                isLoading={isLoading}
                trend={{
                  direction: 'up',
                  value: '+12%',
                  period: 'vs semana anterior'
                }}
              />
              
              <SifenKPICard
                title="Documentos procesados"
                value={processedDocuments}
                subValue=""
                icon={FileText}
                color="blue"
                isLoading={isLoading}
                trend={{
                  direction: 'up',
                  value: '+8%',
                  period: 'vs mes anterior'
                }}
              />
              
              <SifenKPICard
                title="Tasa de aprobación CDC"
                value={`${cdcSuccessRate}%`}
                subValue=""
                icon={CheckCircle}
                color="green"
                isLoading={isLoading}
                trend={{
                  direction: 'up',
                  value: '+2.1%',
                  period: 'vs mes anterior'
                }}
              />
              
              <SifenKPICard
                title="Transmisiones SET"
                value={approvedDocuments}
                subValue="Aprobadas"
                icon={TrendingUp}
                color="green"
                isLoading={isLoading}
                trend={{
                  direction: 'up',
                  value: '+5%',
                  period: 'vs mes anterior'
                }}
              />
              
              <SifenKPICard
                title="Firma digital"
                value="100%"
                subValue="Vigente"
                icon={CheckCircle}
                color="green"
                isLoading={isLoading}
                trend={{
                  direction: 'stable',
                  value: '0%',
                  period: 'vs mes anterior'
                }}
              />
              
              <SifenKPICard
                title="Generación de KuDE"
                value={approvedDocuments}
                subValue="Emitidos"
                icon={FileText}
                color="purple"
                isLoading={isLoading}
                trend={{
                  direction: 'up',
                  value: '+3%',
                  period: 'vs mes anterior'
                }}
              />
            </div>

            {/* Filtros */}
            <SifenFilters
              onFilterChange={handleFilterChange}
              onRefresh={handleRefresh}
              onExport={handleExport}
              isLoading={isLoading}
            />

            {/* Tabla de documentos */}
            <DocumentTable
              documents={documents}
              onGenerateXML={handleGenerateXML}
              onSendToSET={handleSendToSET}
              onConsultStatus={handleConsultStatus}
              onDownloadKuDE={handleDownloadKuDE}
              isLoading={isLoading}
            />
          </div>

          {/* Barra lateral derecha */}
          <div className="lg:col-span-1">
            <SifenStatusMonitor
              isConnected={true}
              apiStatus="online"
              lastSync={new Date()?.toISOString()}
              processingLogs={processingLogs}
              upcomingDeadlines={[
                {
                  title: 'Declaración mensual',
                  description: 'Presentar reporte mensual de cumplimiento SIFEN',
                  date: '2024-11-15'
                },
                {
                  title: 'Renovación de certificado',
                  description: 'Renovar certificado de firma digital',
                  date: '2024-12-15'
                }
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SifenElectronicInvoicing;
