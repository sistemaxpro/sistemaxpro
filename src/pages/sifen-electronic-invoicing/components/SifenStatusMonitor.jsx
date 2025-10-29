import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertTriangle, CheckCircle, Activity, Server } from 'lucide-react';

const SifenStatusMonitor = ({ 
  isConnected = true,
  apiStatus = 'online',
  lastSync,
  upcomingDeadlines = [],
  processingLogs = []
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'offline':
        return <WifiOff className="h-5 w-5 text-red-600" />;
      case 'maintenance':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'offline':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'maintenance':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'online':
        return 'En línea';
      case 'offline':
        return 'Fuera de línea';
      case 'maintenance':
        return 'En mantenimiento';
      default:
        return 'Sin estado';
    }
  };

  const formatTime = (date) => {
    return date?.toLocaleTimeString('es-PY', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Sin registro';
    return new Date(dateString)?.toLocaleString('es-PY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysUntilDeadline = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Estado de la API del SIFEN */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Estado de la API SIFEN
          </h3>
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="h-5 w-5 text-green-600" />
            ) : (
              <WifiOff className="h-5 w-5 text-red-600" />
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className={`flex items-center justify-between p-3 rounded-lg border ${getStatusColor(apiStatus)}`}>
            <div className="flex items-center space-x-3">
              {getStatusIcon(apiStatus)}
              <div>
                <div className="font-medium">Ambiente de producción SET</div>
                <div className="text-sm opacity-75">sifen.set.gov.py</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium">{getStatusLabel(apiStatus)}</div>
              <div className="text-sm opacity-75">{formatTime(currentTime)}</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Última sincronización:</span>
            <span className="font-medium">{formatDate(lastSync)}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Certificado SSL:</span>
            <span className="text-green-600 font-medium">Vigente</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Autenticación mTLS:</span>
            <span className="text-green-600 font-medium">Activa</span>
          </div>
        </div>
      </div>
      {/* Procesamiento reciente */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Procesamiento reciente
          </h3>
          <Activity className="h-5 w-5 text-gray-500" />
        </div>

        <div className="space-y-3">
          {processingLogs?.length > 0 ? (
            processingLogs?.slice(0, 5)?.map((log, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    log?.status === 'success' ? 'bg-green-500' : 
                    log?.status === 'error'? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                  <div>
                    <div className="font-medium text-sm">{log?.operation || 'Generación de XML'}</div>
                    <div className="text-xs text-gray-500">{log?.message || 'Documento procesado correctamente'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">{formatDate(log?.timestamp || new Date()?.toISOString())}</div>
                  <div className="text-xs font-medium">{log?.duration || '1.2s'}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6">
              <Server className="h-8 w-8 mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500 text-sm">Sin actividad reciente de procesamiento</p>
            </div>
          )}
        </div>
      </div>
      {/* Próximos vencimientos regulatorios */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Próximos vencimientos regulatorios
          </h3>
          <AlertTriangle className="h-5 w-5 text-orange-500" />
        </div>

        <div className="space-y-3">
          {upcomingDeadlines?.length > 0 ? (
            upcomingDeadlines?.map((deadline, index) => {
              const daysLeft = getDaysUntilDeadline(deadline?.date);
              return (
                <div key={index} className={`p-3 rounded-lg border ${
                  daysLeft <= 7 ? 'bg-red-50 border-red-200' : 
                  daysLeft <= 30 ? 'bg-yellow-50 border-yellow-200': 'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{deadline?.title || 'Declaración mensual'}</div>
                      <div className="text-xs text-gray-600">{deadline?.description || 'Presentar reporte mensual de cumplimiento SIFEN'}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        daysLeft <= 7 ? 'text-red-600' : 
                        daysLeft <= 30 ? 'text-yellow-600': 'text-blue-600'
                      }`}>
                        {daysLeft > 0 ? `${daysLeft} días` : 'Vencido'}
                      </div>
                      <div className="text-xs text-gray-500">{formatDate(deadline?.date)}</div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">Declaración mensual</div>
                    <div className="text-xs text-gray-600">Presentar reporte mensual de cumplimiento SIFEN</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-yellow-600">15 días</div>
                    <div className="text-xs text-gray-500">15/11/2024</div>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">Renovación de certificado</div>
                    <div className="text-xs text-gray-600">Renovar certificado de firma digital</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-blue-600">45 días</div>
                    <div className="text-xs text-gray-500">15/12/2024</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SifenStatusMonitor;
