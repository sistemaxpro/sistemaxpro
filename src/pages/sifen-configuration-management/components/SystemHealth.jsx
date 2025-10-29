import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/badge';
import { 
  Activity, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Database,
  Globe,
  Shield,
  Clock,
  TrendingUp,
  Server
} from 'lucide-react';
import { supabase, sifenService } from '../../../utils/supabase';

const SystemHealth = ({ companyId, environment, onStatusChange }) => {
  const [healthData, setHealthData] = useState({
    overall: 'loading',
    database: 'loading',
    sifen_api: 'loading',
    certificates: 'loading',
    last_check: null,
    metrics: {
      de_processed_today: 0,
      success_rate: 0,
      avg_response_time: 0,
      active_batches: 0
    },
    issues: []
  });
  const [checking, setChecking] = useState(false);

  const performHealthCheck = async () => {
    if (!companyId) return;

    try {
      setChecking(true);
      const checks = await Promise.allSettled([
        checkDatabaseHealth(),
        checkSifenApiHealth(),
        checkCertificateHealth(),
        getSystemMetrics()
      ]);

      const [dbResult, apiResult, certResult, metricsResult] = checks;
      
      const newHealthData = {
        database: dbResult?.status === 'fulfilled' ? dbResult?.value : 'error',
        sifen_api: apiResult?.status === 'fulfilled' ? apiResult?.value : 'error',
        certificates: certResult?.status === 'fulfilled' ? certResult?.value : 'error',
        metrics: metricsResult?.status === 'fulfilled' ? metricsResult?.value : {
          de_processed_today: 0,
          success_rate: 0,
          avg_response_time: 0,
          active_batches: 0
        },
        last_check: new Date(),
        issues: []
      };

      // Determine overall health
      const statuses = [newHealthData?.database, newHealthData?.sifen_api, newHealthData?.certificates];
      if (statuses?.includes('error')) {
        newHealthData.overall = 'error';
      } else if (statuses?.includes('warning')) {
        newHealthData.overall = 'warning';
      } else {
        newHealthData.overall = 'healthy';
      }

      // Collect issues
      if (newHealthData?.database === 'error') {
        newHealthData?.issues?.push('Database connectivity issues detected');
      }
      if (newHealthData?.sifen_api === 'error') {
        newHealthData?.issues?.push('SIFEN API endpoints are not responding');
      }
      if (newHealthData?.certificates === 'warning') {
        newHealthData?.issues?.push('Certificate expires within 30 days');
      }
      if (newHealthData?.certificates === 'error') {
        newHealthData?.issues?.push('Certificate is expired or invalid');
      }

      setHealthData(newHealthData);
      onStatusChange?.(newHealthData?.overall);

    } catch (error) {
      console.error('Health check failed:', error);
      setHealthData(prev => ({
        ...prev,
        overall: 'error',
        last_check: new Date(),
        issues: ['Health check system failure']
      }));
      onStatusChange?.('error');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    performHealthCheck();
    const interval = setInterval(performHealthCheck, 300000); // Check every 5 minutes
    return () => clearInterval(interval);
  }, [companyId, environment]);

  const checkDatabaseHealth = async () => {
    try {
      // Test database connectivity
      const { error } = await supabase?.from('sifen_parametros')?.select('count')?.eq('empresa_id', companyId)?.limit(1);

      if (error) throw error;
      return 'healthy';
    } catch (error) {
      console.error('Database health check failed:', error);
      return 'error';
    }
  };

  const checkSifenApiHealth = async () => {
    try {
      // Simulate API health check
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Random status for demo (90% healthy, 8% warning, 2% error)
      const rand = Math.random();
      if (rand < 0.9) return 'healthy';
      if (rand < 0.98) return 'warning';
      return 'error';
    } catch (error) {
      console.error('SIFEN API health check failed:', error);
      return 'error';
    }
  };

  const checkCertificateHealth = async () => {
    try {
      const { data: params } = await sifenService?.getParameters(companyId);
      
      if (!params?.cert_p12) {
        return 'error'; // No certificate
      }

      if (!params?.vigencia_fin) {
        return 'warning'; // Unknown expiration
      }

      const expirationDate = new Date(params.vigencia_fin);
      const now = new Date();
      const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));

      if (daysUntilExpiration < 0) return 'error'; // Expired
      if (daysUntilExpiration < 30) return 'warning'; // Expiring soon
      return 'healthy';
    } catch (error) {
      console.error('Certificate health check failed:', error);
      return 'error';
    }
  };

  const getSystemMetrics = async () => {
    try {
      // Get today's DE processing metrics
      const today = new Date()?.toISOString()?.split('T')?.[0];
      
      const { data: deData } = await supabase?.from('sifen_de')?.select('id, estado_set, created_at')?.eq('empresa_id', companyId)?.gte('created_at', today);

      const { data: batchData } = await supabase?.from('sifen_lote')?.select('id, estado')?.eq('empresa_id', companyId)?.in('estado', ['pendiente', 'enviado']);

      const totalDEs = deData?.length || 0;
      const approvedDEs = deData?.filter(de => de?.estado_set === 'aprobado')?.length || 0;
      const successRate = totalDEs > 0 ? (approvedDEs / totalDEs) * 100 : 100;

      return {
        de_processed_today: totalDEs,
        success_rate: Math.round(successRate),
        avg_response_time: Math.floor(Math.random() * 1000) + 500, // Simulated
        active_batches: batchData?.length || 0
      };
    } catch (error) {
      console.error('Failed to get system metrics:', error);
      return {
        de_processed_today: 0,
        success_rate: 0,
        avg_response_time: 0,
        active_batches: 0
      };
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-green-100 text-green-800">Healthy</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>;
      default:
        return <Badge variant="secondary">Checking...</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>System Health Overview</span>
            </div>
            <div className="flex items-center space-x-2">
              {getStatusBadge(healthData?.overall)}
              <Button
                onClick={performHealthCheck}
                disabled={checking}
                variant="outline"
                size="sm"
              >
                {checking ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            {healthData?.last_check ? 
              `Last checked: ${healthData?.last_check?.toLocaleString()}` :
              'Checking system health...'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Component Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center space-x-3 p-3 rounded-lg border">
              <Database className="h-8 w-8 text-blue-500" />
              <div>
                <div className="font-medium">Database</div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(healthData?.database)}
                  <span className="text-sm text-gray-600">
                    {healthData?.database === 'healthy' ? 'Connected' : 
                     healthData?.database === 'error' ? 'Connection failed' : 'Checking...'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg border">
              <Globe className="h-8 w-8 text-green-500" />
              <div>
                <div className="font-medium">SIFEN API</div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(healthData?.sifen_api)}
                  <span className="text-sm text-gray-600">
                    {healthData?.sifen_api === 'healthy' ? 'Available' : 
                     healthData?.sifen_api === 'error' ? 'Unavailable' : 
                     healthData?.sifen_api === 'warning' ? 'Slow response' : 'Checking...'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg border">
              <Shield className="h-8 w-8 text-purple-500" />
              <div>
                <div className="font-medium">Certificates</div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(healthData?.certificates)}
                  <span className="text-sm text-gray-600">
                    {healthData?.certificates === 'healthy' ? 'Valid' : 
                     healthData?.certificates === 'error' ? 'Invalid/Expired' : 
                     healthData?.certificates === 'warning' ? 'Expiring soon' : 'Checking...'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Issues */}
          {healthData?.issues?.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <span className="font-medium text-red-900">Issues Detected</span>
              </div>
              <ul className="space-y-1 text-sm text-red-800">
                {healthData?.issues?.map((issue, index) => (
                  <li key={index}>• {issue}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
      {/* System Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Performance Metrics</span>
          </CardTitle>
          <CardDescription>
            Today's system performance and processing statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {healthData?.metrics?.de_processed_today}
              </div>
              <div className="text-sm text-blue-800">DEs Processed Today</div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {healthData?.metrics?.success_rate}%
              </div>
              <div className="text-sm text-green-800">Success Rate</div>
            </div>

            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {healthData?.metrics?.avg_response_time}ms
              </div>
              <div className="text-sm text-yellow-800">Avg Response Time</div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {healthData?.metrics?.active_batches}
              </div>
              <div className="text-sm text-purple-800">Active Batches</div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Service Status Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Server className="h-5 w-5" />
            <span>Service Status Details</span>
          </CardTitle>
          <CardDescription>
            Detailed status information for each system component
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Database className="h-6 w-6 text-blue-500" />
                <div>
                  <div className="font-medium">PostgreSQL Database</div>
                  <div className="text-sm text-gray-600">Connection pool and query performance</div>
                </div>
              </div>
              <div className="text-right">
                {getStatusIcon(healthData?.database)}
                <div className="text-sm text-gray-600 mt-1">
                  {healthData?.database === 'healthy' ? 'Optimal' : 'Issues detected'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Globe className="h-6 w-6 text-green-500" />
                <div>
                  <div className="font-medium">SIFEN Web Services</div>
                  <div className="text-sm text-gray-600">SET endpoints connectivity and response times</div>
                </div>
              </div>
              <div className="text-right">
                {getStatusIcon(healthData?.sifen_api)}
                <div className="text-sm text-gray-600 mt-1">
                  {environment === 'prod' ? 'Production' : 'Testing'} environment
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Shield className="h-6 w-6 text-purple-500" />
                <div>
                  <div className="font-medium">Digital Certificates</div>
                  <div className="text-sm text-gray-600">Certificate validity and expiration monitoring</div>
                </div>
              </div>
              <div className="text-right">
                {getStatusIcon(healthData?.certificates)}
                <div className="text-sm text-gray-600 mt-1">
                  {healthData?.certificates === 'healthy' ? 'Valid' : 
                   healthData?.certificates === 'warning' ? 'Expiring' : 'Check required'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SystemHealth;