import React, { useState, useEffect } from 'react';
import { useOpenAI } from '../hooks/useOpenAI';
import { 
  SparklesIcon, 
  ChevronRightIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

/**
 * AI Insights Widget - Compact component for showing AI-powered insights
 * Can be embedded in dashboards to provide quick AI analysis
 */
const AIInsightsWidget = ({ 
  title = "Insights con IA",
  mode = 'business', // business, sifen, performance
  onViewDetails,
  className = "",
  data = null
}) => {
  const [insights, setInsights] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { getBusinessInsights, analyzeSifenCompliance, getPerformanceSuggestions, isLoading } = useOpenAI();

  useEffect(() => {
    if (data) {
      generateInsights();
    }
  }, [data, mode]);

  const generateInsights = async () => {
    try {
      let result;
      
      switch (mode) {
        case 'sifen':
          result = await analyzeSifenCompliance(data || {
            document_type: 'factura_electronica',
            status: 'pending_validation',
            amount: 1500000
          });
          break;
          
        case 'performance':
          result = await getPerformanceSuggestions(data || {
            response_time: 245,
            cpu_usage: 68,
            active_users: 1247,
            error_rate: 0.8
          });
          break;
          
        case 'business':
        default:
          result = await getBusinessInsights(
            'Proporciona un análisis rápido del estado actual y recomendaciones clave.',
            data || {
              platform: 'Sistemax Pro',
              active_tenants: 156,
              growth_rate: 12.5,
              compliance_score: 94
            }
          );
          break;
      }
      
      setInsights(result);
    } catch (error) {
      console.error('Error generating insights:', error);
    }
  };

  const getStatusInfo = () => {
    if (!insights) return { color: 'gray', status: 'Cargando...', icon: ArrowPathIcon };
    
    switch (mode) {
      case 'sifen':
        return {
          color: insights?.compliance_status === 'Compliant' ? 'green' : 
                 insights?.compliance_status === 'Warning' ? 'yellow' : 'red',
          status: insights?.compliance_status,
          score: insights?.validation_score,
          icon: insights?.compliance_status === 'Compliant' ? CheckCircleIcon : ExclamationTriangleIcon
        };
        
      case 'performance':
        return {
          color: insights?.overall_health === 'Excellent' ? 'green' :
                 insights?.overall_health === 'Good' ? 'yellow' : 'red',
          status: insights?.overall_health,
          icon: insights?.overall_health === 'Excellent' ? CheckCircleIcon : ExclamationTriangleIcon
        };
        
      case 'business':
      default:
        const confidence = insights?.confidence_level || 0;
        return {
          color: confidence > 0.8 ? 'green' : confidence > 0.6 ? 'yellow' : 'red',
          status: `${Math.round(confidence * 100)}% confianza`,
          score: Math.round(confidence * 100),
          icon: confidence > 0.8 ? CheckCircleIcon : ExclamationTriangleIcon
        };
    }
  };

  const getKeyInfo = () => {
    if (!insights) return [];
    
    switch (mode) {
      case 'sifen':
        return insights?.issues_found?.slice(0, 2) || [];
        
      case 'performance':
        return insights?.critical_issues?.slice(0, 2) || insights?.optimizations?.slice(0, 2) || [];
        
      case 'business':
      default:
        return insights?.key_insights?.slice(0, 2) || [];
    }
  };

  const statusInfo = getStatusInfo();
  const keyInfo = getKeyInfo();
  const StatusIcon = statusInfo?.icon;

  return (
    <motion.div 
      className={`bg-white rounded-lg shadow-sm border overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <SparklesIcon className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">{title}</h3>
          </div>
          {isLoading ? (
            <ArrowPathIcon className="w-4 h-4 text-gray-400 animate-spin" />
          ) : (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-white/50 rounded transition-colors"
            >
              <ChevronRightIcon className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>
      </div>
      {/* Status Overview */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <StatusIcon className={`w-5 h-5 text-${statusInfo?.color}-500`} />
            <span className="font-medium text-gray-900">{statusInfo?.status}</span>
          </div>
          {statusInfo?.score && (
            <span className="text-2xl font-bold text-gray-700">{statusInfo?.score}%</span>
          )}
        </div>

        {/* Progress Bar (for scores) */}
        {statusInfo?.score && (
          <div className="mb-4">
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className={`bg-${statusInfo?.color}-500 h-2 rounded-full transition-all duration-500`}
                style={{ width: `${statusInfo?.score}%` }}
              />
            </div>
          </div>
        )}

        {/* Key Information */}
        {keyInfo?.length > 0 && (
          <div className="space-y-2">
            {keyInfo?.map((info, index) => (
              <div key={index} className="text-sm text-gray-600 flex items-start">
                <span className="w-2 h-2 bg-blue-400 rounded-full mr-2 mt-2 flex-shrink-0"></span>
                <span className="line-clamp-2">
                  {typeof info === 'string' ? info : info?.message || info?.suggestion || info}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Expanded Content */}
        {isExpanded && insights && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 pt-4 border-t space-y-3"
          >
            {/* Summary or additional insights */}
            {mode === 'business' && insights?.summary && (
              <div>
                <h5 className="font-medium text-gray-700 mb-1">Resumen</h5>
                <p className="text-sm text-gray-600 line-clamp-3">{insights?.summary}</p>
              </div>
            )}

            {/* Recommendations or next steps */}
            {(insights?.recommendations || insights?.next_steps) && (
              <div>
                <h5 className="font-medium text-gray-700 mb-2">
                  {mode === 'business' ? 'Recomendaciones' : 'Próximos Pasos'}
                </h5>
                <ul className="text-sm text-gray-600 space-y-1">
                  {(insights?.recommendations || insights?.next_steps)?.slice(0, 3)?.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2 mt-2 flex-shrink-0"></span>
                      <span className="line-clamp-2">
                        {typeof item === 'string' ? item : item?.action || item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t flex space-x-2">
          <button
            onClick={generateInsights}
            disabled={isLoading}
            className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            {isLoading ? 'Analizando...' : 'Actualizar'}
          </button>
          {onViewDetails && (
            <button
              onClick={onViewDetails}
              className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Ver Detalles
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AIInsightsWidget;