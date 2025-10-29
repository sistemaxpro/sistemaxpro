import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/badge';
import { FileText, RefreshCw, Download, Search, Filter, AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { sifenService } from '../../../utils/supabase';

const ActivityLogs = ({ companyId }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage] = useState(50);

  useEffect(() => {
    loadActivityLogs();
  }, [companyId, filterType, dateRange]);

  const loadActivityLogs = async () => {
    if (!companyId) return;

    try {
      setLoading(true);
      const { data, error } = await sifenService?.getActivityLogs(companyId, 100);
      
      if (error) throw error;

      // Filter logs based on date range and type
      let filteredLogs = data || [];
      
      // Date filtering
      if (dateRange !== 'all') {
        const now = new Date();
        let startDate;
        
        switch (dateRange) {
          case 'today':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          default:
            startDate = new Date(0);
        }
        
        filteredLogs = filteredLogs?.filter(log => 
          new Date(log.fecha) >= startDate
        );
      }

      // Type filtering
      if (filterType !== 'all') {
        filteredLogs = filteredLogs?.filter(log => 
          log?.tipo === filterType
        );
      }

      setLogs(filteredLogs);
    } catch (error) {
      console.error('Error loading activity logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLogIcon = (tipo, statusCode) => {
    if (statusCode >= 400) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    
    switch (tipo) {
      case 'certificate_upload':
      case 'certificate_test':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'connection_test':
        return <Info className="h-4 w-4 text-blue-500" />;
      case 'parameters_updated': 
      case 'parameters_created':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'de_generated': 
      case 'de_sent':
        return <FileText className="h-4 w-4 text-purple-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLogTypeBadge = (tipo) => {
    const typeMap = {
      'certificate_upload': { label: 'Certificate', color: 'bg-green-100 text-green-800' },
      'certificate_test': { label: 'Test', color: 'bg-blue-100 text-blue-800' },
      'connection_test': { label: 'Connection', color: 'bg-blue-100 text-blue-800' },
      'parameters_updated': { label: 'Config', color: 'bg-yellow-100 text-yellow-800' },
      'parameters_created': { label: 'Config', color: 'bg-yellow-100 text-yellow-800' },
      'de_generated': { label: 'DE', color: 'bg-purple-100 text-purple-800' },
      'de_sent': { label: 'DE', color: 'bg-purple-100 text-purple-800' },
      'error': { label: 'Error', color: 'bg-red-100 text-red-800' }
    };

    const typeInfo = typeMap?.[tipo] || { label: 'System', color: 'bg-gray-100 text-gray-800' };
    
    return (
      <Badge className={typeInfo?.color}>
        {typeInfo?.label}
      </Badge>
    );
  };

  const getLogDescription = (log) => {
    const descriptions = {
      'certificate_upload': 'Digital certificate uploaded successfully',
      'certificate_test': 'Certificate validation test performed',
      'connection_test': 'Connection test to SIFEN endpoints',
      'parameters_updated': 'SIFEN parameters configuration updated',
      'parameters_created': 'SIFEN parameters configuration created',
      'de_generated': 'Electronic document (DE) generated',
      'de_sent': 'Electronic document sent to SET',
      'error': log?.error_message || 'System error occurred'
    };

    return descriptions?.[log?.tipo] || `${log?.tipo} operation performed`;
  };

  let filteredLogs = logs?.filter(log =>
    searchTerm === '' || 
    getLogDescription(log)?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    log?.tipo?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  // Pagination
  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = filteredLogs?.slice(indexOfFirstLog, indexOfLastLog);
  const totalPages = Math.ceil(filteredLogs?.length / logsPerPage);

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'Type', 'Description', 'Status Code', 'Error Message'],
      ...filteredLogs?.map(log => [
        new Date(log.fecha)?.toLocaleString(),
        log?.tipo,
        getLogDescription(log),
        log?.status_code || 'N/A',
        log?.error_message || ''
      ])
    ]?.map(row => row?.map(field => `"${field}"`)?.join(','))?.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL?.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sifen-logs-${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
    a?.click();
    window.URL?.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Activity Logs</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={exportLogs}
                variant="outline"
                size="sm"
                disabled={filteredLogs?.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button
                onClick={loadActivityLogs}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            System activity logs and audit trail for SIFEN operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e?.target?.value)}
                  placeholder="Search logs..."
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>
              <Select value={filterType} onValueChange={setFilterType}>
                <option value="all">All Types</option>
                <option value="certificate_upload">Certificate Upload</option>
                <option value="certificate_test">Certificate Test</option>
                <option value="connection_test">Connection Test</option>
                <option value="parameters_updated">Config Updates</option>
                <option value="de_generated">DE Generated</option>
                <option value="de_sent">DE Sent</option>
                <option value="error">Errors</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">This Month</option>
                <option value="all">All Time</option>
              </Select>
            </div>

            <div className="flex items-end">
              <div className="text-sm text-gray-600">
                <div className="font-medium">{filteredLogs?.length} logs</div>
                <div>Page {currentPage} of {totalPages || 1}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Logs List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
              <div className="text-gray-600">Loading activity logs...</div>
            </div>
          ) : currentLogs?.length === 0 ? (
            <div className="p-8 text-center">
              <FileText className="h-8 w-8 mx-auto mb-4 text-gray-400" />
              <div className="text-gray-600 mb-2">No logs found</div>
              <div className="text-sm text-gray-500">
                Try adjusting your search or filter criteria
              </div>
            </div>
          ) : (
            <div className="divide-y">
              {currentLogs?.map((log, index) => (
                <div key={log?.id || index} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">
                      {getLogIcon(log?.tipo, log?.status_code)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        {getLogTypeBadge(log?.tipo)}
                        <span className="text-sm text-gray-500">
                          {new Date(log.fecha)?.toLocaleString()}
                        </span>
                        {log?.status_code && (
                          <Badge 
                            variant={log?.status_code >= 400 ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {log?.status_code}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {getLogDescription(log)}
                      </div>
                      
                      {log?.error_message && (
                        <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                          {log?.error_message}
                        </div>
                      )}
                      
                      {(log?.request_xml || log?.response_xml) && (
                        <div className="mt-2">
                          <details className="text-xs">
                            <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
                              Technical Details
                            </summary>
                            <div className="mt-2 p-2 bg-gray-100 rounded font-mono text-xs">
                              {log?.request_xml && (
                                <div className="mb-2">
                                  <div className="font-medium">Request:</div>
                                  <div className="truncate">{log?.request_xml}</div>
                                </div>
                              )}
                              {log?.response_xml && (
                                <div>
                                  <div className="font-medium">Response:</div>
                                  <div className="truncate">{log?.response_xml}</div>
                                </div>
                              )}
                            </div>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {indexOfFirstLog + 1} to {Math.min(indexOfLastLog, filteredLogs?.length)} of {filteredLogs?.length} logs
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
            >
              Previous
            </Button>
            
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            
            <Button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;