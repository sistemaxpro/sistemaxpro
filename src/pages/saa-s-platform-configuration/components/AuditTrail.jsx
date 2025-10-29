import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/badge';
import { History, Search, Download, RefreshCw, User, Calendar, FileText, Clock, Eye } from 'lucide-react';

export default function AuditTrail({ auditLogs, onRefresh }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh?.();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const filteredLogs = auditLogs?.filter(log => {
    if (!searchTerm) return true;
    return (log?.changed_field?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    log?.new_value?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    log?.change_reason?.toLowerCase()?.includes(searchTerm?.toLowerCase()) || log?.user_profiles?.full_name?.toLowerCase()?.includes(searchTerm?.toLowerCase()));
  }) || [];

  const exportAuditLog = () => {
    const exportData = {
      export_date: new Date()?.toISOString(),
      total_entries: filteredLogs?.length,
      audit_entries: filteredLogs?.map(log => ({
        timestamp: log?.created_at,
        user: log?.user_profiles?.full_name || 'System',
        action: log?.changed_field,
        description: log?.new_value,
        reason: log?.change_reason
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-log-${new Date()?.toISOString()?.split('T')?.[0]}.json`;
    document.body?.appendChild(link);
    link?.click();
    document.body?.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getActionBadge = (field) => {
    const badges = {
      'initial_setup': { color: 'bg-blue-100 text-blue-800', label: 'Setup' },
      'configuration_update': { color: 'bg-green-100 text-green-800', label: 'Update' },
      'branding_change': { color: 'bg-purple-100 text-purple-800', label: 'Branding' },
      'company_info_change': { color: 'bg-orange-100 text-orange-800', label: 'Company' },
      'system_change': { color: 'bg-red-100 text-red-800', label: 'System' },
      'sifen_change': { color: 'bg-yellow-100 text-yellow-800', label: 'SIFEN' }
    };

    const badge = badges?.[field] || { color: 'bg-gray-100 text-gray-800', label: 'Other' };
    return <Badge className={`${badge?.color}`}>{badge?.label}</Badge>;
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Unknown';
    
    const now = new Date();
    const past = new Date(timestamp);
    const diffInMinutes = Math.floor((now - past) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays}d ago`;
    
    return past?.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <Card>
        <CardHeader className="">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <History className="w-5 h-5" />
                <span>Configuration Audit Trail</span>
              </CardTitle>
              <CardDescription className="">
                Track all configuration changes and system activities
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                onClick={exportAuditLog}
                disabled={filteredLogs?.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button 
                variant="outline" 
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search audit logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e?.target?.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="outline">
              {filteredLogs?.length} entries
            </Badge>
          </div>
        </CardContent>
      </Card>
      {/* Audit Log Entries */}
      <div className="grid gap-6">
        {filteredLogs?.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No audit entries found</h3>
              <p className="text-gray-600">
                {searchTerm ? 'Try adjusting your search terms.' : 'Configuration changes will appear here.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredLogs?.map((log, index) => (
              <Card key={log?.id || index} className="hover:shadow-md transition-shadow">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {getActionBadge(log?.changed_field)}
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <User className="w-4 h-4" />
                          <span>{log?.user_profiles?.full_name || 'System User'}</span>
                          <span>•</span>
                          <Clock className="w-4 h-4" />
                          <span>{formatTimeAgo(log?.created_at)}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="font-medium text-gray-900">
                          {log?.new_value || 'Configuration change'}
                        </div>
                        {log?.change_reason && (
                          <div className="text-sm text-gray-600">
                            Reason: {log?.change_reason}
                          </div>
                        )}
                        <div className="text-xs text-gray-500">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {log?.created_at ? new Date(log.created_at)?.toLocaleString() : 'Unknown date'}
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedEntry(selectedEntry === log?.id ? null : log?.id)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Expanded Details */}
                  {selectedEntry === log?.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <h4 className="font-medium text-sm text-gray-700 mb-2">Change Details</h4>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Field Changed:</span>
                            <p className="font-medium">{log?.changed_field || 'Not specified'}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Previous Value:</span>
                            <p className="font-medium">{log?.old_value || 'Not recorded'}</p>
                          </div>
                          <div className="md:col-span-2">
                            <span className="text-gray-600">New Value:</span>
                            <p className="font-medium">{log?.new_value || 'Not specified'}</p>
                          </div>
                          {log?.change_reason && (
                            <div className="md:col-span-2">
                              <span className="text-gray-600">Change Reason:</span>
                              <p className="font-medium">{log?.change_reason}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      {/* Audit Summary */}
      {filteredLogs?.length > 0 && (
        <Card>
          <CardHeader className="">
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Audit Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{filteredLogs?.length}</div>
                <div className="text-sm text-gray-600">Total Changes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {new Set(filteredLogs.map(log => log?.user_id))?.size}
                </div>
                <div className="text-sm text-gray-600">Users Involved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {filteredLogs?.length > 0 ? 
                    Math.ceil((Date.now() - new Date(filteredLogs[filteredLogs.length - 1]?.created_at)) / (1000 * 60 * 60 * 24)) : 0
                  }
                </div>
                <div className="text-sm text-gray-600">Days Tracked</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {filteredLogs?.filter(log => 
                    new Date(log?.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                  )?.length}
                </div>
                <div className="text-sm text-gray-600">Recent (24h)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}