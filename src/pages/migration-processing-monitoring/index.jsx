import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/card';
import Button from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { PlayCircle, PauseCircle, StopCircle, AlertTriangle, CheckCircle, Clock, Activity, Database, Users, Settings, RefreshCw, Download, FileText, Zap, Monitor } from 'lucide-react';

export default function MigrationProcessingMonitoring() {
  const [migrationBatches, setMigrationBatches] = useState([]);
  const [processingStats, setProcessingStats] = useState({
    activeBatches: 0,
    processedRecords: 0,
    validationErrors: 0,
    avgProcessingTime: 0
  });
  const [systemMetrics, setSystemMetrics] = useState({
    cpuUsage: 0,
    memoryUsage: 0,
    throughput: 0
  });
  const [recentErrors, setRecentErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMigrationData = async () => {
    try {
      setLoading(true);
      
      // Load migration batches with progress
      const { data: batches, error: batchesError } = await supabase
        ?.from('migration_batches')
        ?.select(`
          id,
          batch_name,
          description,
          status,
          priority,
          total_records,
          processed_records,
          successful_records,
          failed_records,
          validation_errors,
          started_at,
          estimated_completion_time,
          created_at,
          data_sources(name, source_type)
        `)
        ?.order('created_at', { ascending: false })
        ?.limit(10);

      if (batchesError) {
        setError(batchesError?.message);
        return;
      }

      setMigrationBatches(batches || []);

      // Calculate processing stats
      const stats = (batches || [])?.reduce((acc, batch) => ({
        activeBatches: acc?.activeBatches + (batch?.status === 'in_progress' ? 1 : 0),
        processedRecords: acc?.processedRecords + (batch?.processed_records || 0),
        validationErrors: acc?.validationErrors + (batch?.validation_errors || 0),
        avgProcessingTime: acc?.avgProcessingTime // Will calculate separately
      }), { activeBatches: 0, processedRecords: 0, validationErrors: 0, avgProcessingTime: 4.2 });

      setProcessingStats(stats);

      // Load recent validation errors
      const { data: errors, error: errorsError } = await supabase
        ?.from('validation_errors')
        ?.select(`
          id,
          field_name,
          error_type,
          error_message,
          is_resolved,
          created_at,
          migration_batches(batch_name)
        `)
        ?.order('created_at', { ascending: false })
        ?.limit(5);

      if (!errorsError) {
        setRecentErrors(errors || []);
      }

      // Simulate system metrics (in real implementation, get from monitoring service)
      setSystemMetrics({
        cpuUsage: Math.floor(Math.random() * 30) + 40, // 40-70%
        memoryUsage: Math.floor(Math.random() * 20) + 60, // 60-80%
        throughput: Math.floor(Math.random() * 50) + 150 // 150-200 records/min
      });

    } catch (err) {
      setError('Failed to load migration data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMigrationData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadMigrationData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleBatchAction = async (batchId, action) => {
    try {
      let newStatus;
      switch (action) {
        case 'start':
          newStatus = 'in_progress';
          break;
        case 'pause':
          newStatus = 'paused';
          break;
        case 'stop':
          newStatus = 'cancelled';
          break;
        default:
          return;
      }

      const { error } = await supabase
        ?.from('migration_batches')
        ?.update({ 
          status: newStatus,
          started_at: action === 'start' ? new Date()?.toISOString() : undefined
        })
        ?.eq('id', batchId);

      if (error) {
        setError(`Failed to ${action} batch: ${error?.message}`);
        return;
      }

      // Reload data
      loadMigrationData();
    } catch (err) {
      setError(`Failed to ${action} batch`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'paused': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'normal': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const calculateProgress = (processed, total) => {
    return total > 0 ? Math.round((processed / total) * 100) : 0;
  };

  const formatDuration = (startTime) => {
    if (!startTime) return 'Not started';
    const duration = Date.now() - new Date(startTime)?.getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-300 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4]?.map(i => (
                <div key={i} className="h-24 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Migration Processing & Monitoring</h1>
            <p className="text-gray-600 mt-1">Real-time oversight of data import operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={loadMigrationData}
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button className="flex items-center space-x-2 bg-red-600 hover:bg-red-700">
              <StopCircle className="h-4 w-4" />
              <span>Emergency Stop</span>
            </Button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Processing Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Batches</p>
                <p className="text-3xl font-bold text-gray-900">{processingStats?.activeBatches}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600">↗ 2 started today</span>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Processed Records</p>
                <p className="text-3xl font-bold text-gray-900">{processingStats?.processedRecords?.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Database className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600">↗ +1,240 last hour</span>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Validation Errors</p>
                <p className="text-3xl font-bold text-red-600">{processingStats?.validationErrors}</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-red-600">↗ +3 last hour</span>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Processing Time</p>
                <p className="text-3xl font-bold text-gray-900">{processingStats?.avgProcessingTime}s</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600">↓ -0.3s improvement</span>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Processing Queue */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Live Processing Timeline</h2>
                <div className="flex items-center space-x-2">
                  <Button size="sm" className="flex items-center space-x-1">
                    <Settings className="h-4 w-4" />
                    <span>Configure</span>
                  </Button>
                </div>
              </div>
              
              <div className="space-y-4">
                {migrationBatches?.length === 0 ? (
                  <div className="text-center py-8">
                    <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No migration batches found</p>
                  </div>
                ) : (
                  migrationBatches?.map((batch) => (
                    <div key={batch?.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-gray-900">{batch?.batch_name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(batch?.status)}`}>
                            {batch?.status}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(batch?.priority)}`}>
                            {batch?.priority}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {batch?.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleBatchAction(batch?.id, 'start')}
                              className="flex items-center space-x-1"
                            >
                              <PlayCircle className="h-4 w-4" />
                              <span>Start</span>
                            </Button>
                          )}
                          {batch?.status === 'in_progress' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleBatchAction(batch?.id, 'pause')}
                                className="flex items-center space-x-1 bg-yellow-600 hover:bg-yellow-700"
                              >
                                <PauseCircle className="h-4 w-4" />
                                <span>Pause</span>
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleBatchAction(batch?.id, 'stop')}
                                className="flex items-center space-x-1 bg-red-600 hover:bg-red-700"
                              >
                                <StopCircle className="h-4 w-4" />
                                <span>Stop</span>
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600">{batch?.description}</p>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-500">
                            Source: {batch?.data_sources?.name}
                          </span>
                          <span className="text-gray-500">
                            Type: {batch?.data_sources?.source_type}
                          </span>
                        </div>
                        <span className="text-gray-500">
                          Duration: {formatDuration(batch?.started_at)}
                        </span>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {batch?.processed_records?.toLocaleString()} / {batch?.total_records?.toLocaleString()} records
                          </span>
                          <span className="text-gray-600">
                            {calculateProgress(batch?.processed_records, batch?.total_records)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${calculateProgress(batch?.processed_records, batch?.total_records)}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                          <span className="text-green-600 flex items-center space-x-1">
                            <CheckCircle className="h-4 w-4" />
                            <span>{batch?.successful_records?.toLocaleString()} successful</span>
                          </span>
                          <span className="text-red-600 flex items-center space-x-1">
                            <AlertTriangle className="h-4 w-4" />
                            <span>{batch?.failed_records} failed</span>
                          </span>
                        </div>
                        {batch?.validation_errors > 0 && (
                          <span className="text-orange-600 text-xs">
                            {batch?.validation_errors} validation errors
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* System Performance */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">System Performance</h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">CPU Usage</span>
                    <span className="text-gray-900">{systemMetrics?.cpuUsage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${systemMetrics?.cpuUsage > 80 ? 'bg-red-500' : systemMetrics?.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${systemMetrics?.cpuUsage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Memory Usage</span>
                    <span className="text-gray-900">{systemMetrics?.memoryUsage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${systemMetrics?.memoryUsage > 85 ? 'bg-red-500' : systemMetrics?.memoryUsage > 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${systemMetrics?.memoryUsage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Throughput</span>
                    <span className="text-sm font-medium text-gray-900">{systemMetrics?.throughput} rec/min</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Error Log Feed */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Errors</h2>
                <Button size="sm" className="flex items-center space-x-1">
                  <FileText className="h-4 w-4" />
                  <span>View All</span>
                </Button>
              </div>
              
              <div className="space-y-3">
                {recentErrors?.length === 0 ? (
                  <p className="text-sm text-gray-500">No recent errors</p>
                ) : (
                  recentErrors?.map((error) => (
                    <div key={error?.id} className="border-l-4 border-red-400 pl-3 py-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{error?.error_type}</p>
                          <p className="text-xs text-gray-600 mt-1">{error?.error_message}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Field: {error?.field_name} • Batch: {error?.migration_batches?.batch_name}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${error?.is_resolved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {error?.is_resolved ? 'Resolved' : 'Active'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              
              <div className="space-y-3">
                <Button className="w-full flex items-center space-x-2 justify-start">
                  <Download className="h-4 w-4" />
                  <span>Export Processing Report</span>
                </Button>
                <Button className="w-full flex items-center space-x-2 justify-start">
                  <Monitor className="h-4 w-4" />
                  <span>View System Logs</span>
                </Button>
                <Button className="w-full flex items-center space-x-2 justify-start">
                  <Zap className="h-4 w-4" />
                  <span>Optimize Performance</span>
                </Button>
                <Button className="w-full flex items-center space-x-2 justify-start">
                  <Users className="h-4 w-4" />
                  <span>Manage Queue Priority</span>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}