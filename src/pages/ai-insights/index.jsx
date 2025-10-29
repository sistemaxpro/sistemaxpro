import React, { useState, useEffect } from 'react';
import { useOpenAI } from '../../hooks/useOpenAI';
import AIChat from '../../components/AIChat';
import { 
  SparklesIcon, 
  ChartBarIcon, 
  DocumentCheckIcon, 
  CpuChipIcon,
  ChatBubbleLeftRightIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import Icon from '../../components/AppIcon';


/**
 * AI Insights Dashboard for Sistemax Pro
 * Central hub for AI-powered business intelligence and recommendations
 */
const AIInsightsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showChat, setShowChat] = useState(false);
  const [chatTopic, setChatTopic] = useState(null);
  const [insights, setInsights] = useState(null);
  const [complianceAnalysis, setComplianceAnalysis] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [reports, setReports] = useState([]);

  const { 
    getBusinessInsights, 
    analyzeSifenCompliance, 
    generateReport,
    getPerformanceSuggestions,
    isLoading, 
    error, 
    reset 
  } = useOpenAI();

  // Mock system data - in real app this would come from your backend
  const mockSystemMetrics = {
    response_time: 245,
    cpu_usage: 68,
    memory_usage: 72,
    active_users: 1247,
    daily_transactions: 3842,
    error_rate: 0.8,
    uptime: 99.7
  };

  const mockSifenData = {
    document_type: 'factura_electronica',
    ruc: '80123456-7',
    document_number: 'FE001-001-0000123',
    amount: 1500000,
    tax_amount: 150000,
    status: 'pending_validation',
    xml_structure: 'valid',
    digital_signature: 'present'
  };

  // Load initial insights
  useEffect(() => {
    handleGenerateInsights();
    handleAnalyzeCompliance();
    handlePerformanceAnalysis();
  }, []);

  const handleGenerateInsights = async () => {
    try {
      const businessContext = {
        platform: 'Sistemax Pro',
        industry: 'SaaS - Facturación Electrónica',
        market: 'Paraguay',
        active_tenants: 156,
        monthly_revenue: 45000,
        growth_rate: 12.5,
        compliance_score: 94
      };

      const result = await getBusinessInsights(
        'Proporciona un análisis completo del estado actual de la plataforma SaaS y recomienda estrategias para mejorar el crecimiento y la retención de clientes.',
        businessContext
      );
      
      setInsights(result);
    } catch (error) {
      console.error('Error generating insights:', error);
    }
  };

  const handleAnalyzeCompliance = async () => {
    try {
      const result = await analyzeSifenCompliance(mockSifenData);
      setComplianceAnalysis(result);
    } catch (error) {
      console.error('Error analyzing compliance:', error);
    }
  };

  const handlePerformanceAnalysis = async () => {
    try {
      const result = await getPerformanceSuggestions(mockSystemMetrics);
      setPerformanceData(result);
    } catch (error) {
      console.error('Error analyzing performance:', error);
    }
  };

  const handleGenerateReport = async (reportType) => {
    try {
      const reportData = {
        financial: {
          revenue: 45000,
          growth: 12.5,
          churn: 2.1,
          mrr: 38000,
          arpu: 289
        },
        compliance: {
          documents_processed: 15420,
          success_rate: 96.8,
          errors: 494,
          pending: 12
        },
        performance: mockSystemMetrics
      };

      const result = await generateReport(reportType, reportData?.[reportType]);
      
      const newReport = {
        id: Date.now(),
        type: reportType,
        data: result,
        generated_at: new Date()?.toISOString()
      };

      setReports(prev => [newReport, ...prev?.slice(0, 4)]); // Keep last 5 reports
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const openChatWithTopic = (topic) => {
    setChatTopic(topic);
    setShowChat(true);
  };

  const tabs = [
    { id: 'overview', label: 'Resumen Ejecutivo', icon: ChartBarIcon },
    { id: 'compliance', label: 'Análisis SIFEN', icon: DocumentCheckIcon },
    { id: 'performance', label: 'Rendimiento', icon: CpuChipIcon },
    { id: 'reports', label: 'Reportes IA', icon: SparklesIcon }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Compliant': case'Excellent':
        return 'text-green-600 bg-green-100';
      case 'Warning': case'Good':
        return 'text-yellow-600 bg-yellow-100';
      case 'Error': case'Poor':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Compliant': case'Excellent':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'Warning': case'Good':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      case 'Error': case'Poor':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      default:
        return <ClockIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <SparklesIcon className="w-8 h-8 text-purple-600 mr-3" />
                  Insights con IA
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Análisis inteligente y recomendaciones para tu plataforma SaaS
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => openChatWithTopic('general')}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5 mr-2" />
                  Chat IA
                </button>
                <button
                  onClick={() => {
                    reset();
                    handleGenerateInsights();
                    handleAnalyzeCompliance();
                    handlePerformanceAnalysis();
                  }}
                  className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <ArrowPathIcon className="w-5 h-5 mr-2" />
                  Actualizar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs?.map((tab) => {
              const Icon = tab?.icon;
              return (
                <button
                  key={tab?.id}
                  onClick={() => setActiveTab(tab?.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab?.id
                      ? 'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-2" />
                  {tab?.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {isLoading && !insights ? (
              <div className="text-center py-12">
                <ArrowPathIcon className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Generando insights con IA...</p>
              </div>
            ) : insights ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Executive Summary */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen Ejecutivo</h3>
                  <p className="text-gray-700 leading-relaxed">{insights?.summary}</p>
                  
                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Insights Principales</h4>
                    <ul className="space-y-2">
                      {insights?.key_insights?.map((insight, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Confidence & Metrics */}
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Confianza del Análisis</h4>
                    <div className="flex items-center justify-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {Math.round((insights?.confidence_level || 0) * 100)}%
                      </div>
                    </div>
                    <div className="mt-4 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(insights?.confidence_level || 0) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Métricas a Monitorear</h4>
                    <ul className="space-y-2">
                      {insights?.metrics_to_monitor?.slice(0, 5)?.map((metric, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-center">
                          <ChartBarIcon className="w-4 h-4 text-gray-400 mr-2" />
                          {metric}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Recommendations */}
            {insights?.recommendations && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recomendaciones Estratégicas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights?.recommendations?.map((rec, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{rec?.action}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          rec?.priority === 'Alta' ? 'bg-red-100 text-red-800' :
                          rec?.priority === 'Media'? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {rec?.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{rec?.impact}</p>
                      {rec?.timeline && (
                        <p className="text-xs text-gray-500">Plazo: {rec?.timeline}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Compliance Tab */}
        {activeTab === 'compliance' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {isLoading && !complianceAnalysis ? (
              <div className="text-center py-12">
                <ArrowPathIcon className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Analizando cumplimiento SIFEN...</p>
              </div>
            ) : complianceAnalysis ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Status Overview */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado del Cumplimiento</h3>
                    <div className={`flex items-center justify-center p-4 rounded-lg ${getStatusColor(complianceAnalysis?.compliance_status)}`}>
                      {getStatusIcon(complianceAnalysis?.compliance_status)}
                      <span className="ml-2 font-semibold">{complianceAnalysis?.compliance_status}</span>
                    </div>
                    <div className="mt-4 text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {complianceAnalysis?.validation_score}%
                      </div>
                      <div className="text-sm text-gray-500">Puntuación de Validación</div>
                    </div>
                  </div>

                  {/* Processing Time */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Tiempo de Procesamiento</h4>
                    <div className="text-center">
                      <ClockIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <div className="text-lg font-semibold text-gray-900">
                        {complianceAnalysis?.estimated_processing_time || 'N/A'}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Acciones Rápidas</h4>
                    <div className="space-y-2">
                      <button
                        onClick={() => openChatWithTopic('sifen')}
                        className="w-full text-left px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
                      >
                        Consultar IA sobre SIFEN
                      </button>
                      <button
                        onClick={handleAnalyzeCompliance}
                        className="w-full text-left px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded hover:bg-gray-100 transition-colors"
                      >
                        Reanalizar Documento
                      </button>
                    </div>
                  </div>
                </div>

                {/* Issues Found */}
                {complianceAnalysis?.issues_found?.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Problemas Identificados</h3>
                    <div className="space-y-4">
                      {complianceAnalysis?.issues_found?.map((issue, index) => (
                        <div key={index} className={`p-4 rounded-lg border-l-4 ${
                          issue?.severity === 'Critical' ? 'border-red-500 bg-red-50' :
                          issue?.severity === 'Warning'? 'border-yellow-500 bg-yellow-50' : 'border-blue-500 bg-blue-50'
                        }`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  issue?.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                                  issue?.severity === 'Warning'? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {issue?.severity}
                                </span>
                                {issue?.field && (
                                  <span className="ml-2 text-sm font-medium text-gray-700">
                                    Campo: {issue?.field}
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 text-sm text-gray-700">{issue?.message}</p>
                              {issue?.solution && (
                                <div className="mt-2 p-2 bg-white rounded border">
                                  <p className="text-sm text-gray-600">
                                    <strong>Solución:</strong> {issue?.solution}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next Steps */}
                {complianceAnalysis?.next_steps?.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Próximos Pasos</h3>
                    <ul className="space-y-2">
                      {complianceAnalysis?.next_steps?.map((step, index) => (
                        <li key={index} className="flex items-start">
                          <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : null}
          </motion.div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {isLoading && !performanceData ? (
              <div className="text-center py-12">
                <ArrowPathIcon className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Analizando rendimiento del sistema...</p>
              </div>
            ) : performanceData ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Overall Health */}
                  <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                    <h4 className="font-semibold text-gray-900 mb-2">Salud General</h4>
                    <div className={`text-2xl font-bold ${getStatusColor(performanceData?.overall_health)?.replace('bg-', 'text-')?.replace('-100', '-600')}`}>
                      {performanceData?.overall_health}
                    </div>
                  </div>

                  {/* System Metrics */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Métricas Actuales</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>CPU:</span>
                        <span className="font-medium">{mockSystemMetrics?.cpu_usage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Memoria:</span>
                        <span className="font-medium">{mockSystemMetrics?.memory_usage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Uptime:</span>
                        <span className="font-medium">{mockSystemMetrics?.uptime}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Users & Transactions */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Actividad</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Usuarios Activos:</span>
                        <span className="font-medium">{mockSystemMetrics?.active_users?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transacciones:</span>
                        <span className="font-medium">{mockSystemMetrics?.daily_transactions?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tasa de Error:</span>
                        <span className="font-medium">{mockSystemMetrics?.error_rate}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Acciones</h4>
                    <div className="space-y-2">
                      <button
                        onClick={() => openChatWithTopic('performance')}
                        className="w-full text-left px-3 py-2 text-sm bg-green-50 text-green-700 rounded hover:bg-green-100 transition-colors"
                      >
                        Consultar IA
                      </button>
                      <button
                        onClick={handlePerformanceAnalysis}
                        className="w-full text-left px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded hover:bg-gray-100 transition-colors"
                      >
                        Reanalizar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Critical Issues */}
                {performanceData?.critical_issues?.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Problemas Críticos</h3>
                    <div className="space-y-3">
                      {performanceData?.critical_issues?.map((issue, index) => (
                        <div key={index} className="flex items-start p-3 bg-red-50 border border-red-200 rounded-lg">
                          <ExclamationTriangleIcon className="w-5 h-5 text-red-500 mr-3 mt-0.5" />
                          <span className="text-red-700">{issue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optimization Suggestions */}
                {performanceData?.optimizations?.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Sugerencias de Optimización</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {performanceData?.optimizations?.map((opt, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{opt?.category}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              opt?.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                              opt?.difficulty === 'Medium'? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {opt?.difficulty}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{opt?.suggestion}</p>
                          {opt?.expected_improvement && (
                            <p className="text-xs text-green-600">
                              <strong>Mejora esperada:</strong> {opt?.expected_improvement}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </motion.div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Generar Reportes con IA</h3>
              <p className="text-gray-600 mb-6">
                Crea reportes inteligentes con análisis automatizados y recomendaciones basadas en IA.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { type: 'financial', label: 'Reporte Financiero', desc: 'Análisis de ingresos y métricas financieras', color: 'blue' },
                  { type: 'compliance', label: 'Reporte de Cumplimiento', desc: 'Estado SIFEN y compliance regulatorio', color: 'green' },
                  { type: 'performance', label: 'Reporte de Rendimiento', desc: 'Métricas del sistema y optimizaciones', color: 'purple' }
                ]?.map((report) => (
                  <button
                    key={report?.type}
                    onClick={() => handleGenerateReport(report?.type)}
                    disabled={isLoading}
                    className={`p-4 border rounded-lg text-left hover:border-${report?.color}-300 hover:bg-${report?.color}-50 transition-colors disabled:opacity-50`}
                  >
                    <h4 className="font-medium text-gray-900 mb-2">{report?.label}</h4>
                    <p className="text-sm text-gray-600">{report?.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generated Reports */}
            {reports?.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Reportes Generados</h3>
                <div className="space-y-4">
                  {reports?.map((report) => (
                    <div key={report?.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">{report?.data?.title}</h4>
                          <p className="text-sm text-gray-500">
                            {new Date(report.generated_at)?.toLocaleString()}
                          </p>
                        </div>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {report?.type}
                        </span>
                      </div>
                      
                      <div className="mb-4">
                        <h5 className="font-medium text-gray-700 mb-2">Resumen Ejecutivo</h5>
                        <p className="text-sm text-gray-600">{report?.data?.executive_summary}</p>
                      </div>

                      {report?.data?.key_metrics?.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          {report?.data?.key_metrics?.slice(0, 4)?.map((metric, index) => (
                            <div key={index} className="text-center p-2 bg-gray-50 rounded">
                              <div className="text-lg font-semibold text-gray-900">{metric?.value}</div>
                              <div className="text-xs text-gray-600">{metric?.metric}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {report?.data?.insights?.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-700 mb-2">Insights Principales</h5>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {report?.data?.insights?.slice(0, 3)?.map((insight, index) => (
                              <li key={index} className="flex items-start">
                                <span className="w-2 h-2 bg-blue-400 rounded-full mr-2 mt-2 flex-shrink-0"></span>
                                {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
      {/* AI Chat Modal */}
      <AIChat
        isOpen={showChat}
        onClose={() => {
          setShowChat(false);
          setChatTopic(null);
        }}
        initialTopic={chatTopic}
      />
    </div>
  );
};

export default AIInsightsPage;