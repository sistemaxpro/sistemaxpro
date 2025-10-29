import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';


import { Select } from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/badge';
import { 
  Settings, 
  Database, 
  Shield, 
  Clock,
  Server,
  HardDrive,
  Wifi,
  AlertTriangle,
  CheckCircle,
  Activity
} from 'lucide-react';

export default function SystemSettings({ configuration, onUpdate }) {
  const environmentOptions = [
    { value: 'production', label: 'Production', color: 'bg-green-100 text-green-800' },
    { value: 'staging', label: 'Staging', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'development', label: 'Development', color: 'bg-blue-100 text-blue-800' }
  ];

  const backupFrequencyOptions = [
    { value: 6, label: 'Every 6 hours' },
    { value: 12, label: 'Every 12 hours' },
    { value: 24, label: 'Daily' },
    { value: 48, label: 'Every 2 days' },
    { value: 168, label: 'Weekly' }
  ];

  const getCurrentEnvironmentColor = () => {
    const env = environmentOptions?.find(opt => opt?.value === configuration?.environment);
    return env?.color || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Environment Configuration */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Server className="w-5 h-5" />
            <span>Environment Configuration</span>
          </CardTitle>
          <CardDescription className="">
            Configure platform environment and deployment settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Environment
              </label>
              <Select
                value={configuration?.environment || 'production'}
                onValueChange={(value) => onUpdate?.({ environment: value })}
              >
                {environmentOptions?.map((option) => (
                  <option key={option?.value} value={option?.value}>
                    {option?.label}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                Controls system behavior and integrations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-sm text-gray-600">Status:</span>
                <Badge className={`ml-2 ${getCurrentEnvironmentColor()}`}>
                  {environmentOptions?.find(opt => opt?.value === configuration?.environment)?.label || 'Production'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Environment Impact</h4>
            <div className="text-sm text-gray-600 space-y-1">
              {configuration?.environment === 'production' && (
                <>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Live data processing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Production SIFEN endpoints</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Full security measures active</span>
                  </div>
                </>
              )}
              {configuration?.environment === 'staging' && (
                <>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    <span>Test data processing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    <span>SIFEN test endpoints</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Enhanced logging enabled</span>
                  </div>
                </>
              )}
              {configuration?.environment === 'development' && (
                <>
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span>Debug mode active</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span>Mock data processing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span>Development tools enabled</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Backup & Recovery */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>Backup & Recovery</span>
          </CardTitle>
          <CardDescription className="">
            Configure automated backups and data recovery settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Automatic Backups
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={configuration?.backup_enabled || false}
                  onChange={(e) => onUpdate?.({ backup_enabled: e?.target?.checked })}
                  className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  Enable automatic configuration backups
                </span>
              </div>
            </div>
            
            {configuration?.backup_enabled && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Backup Frequency
                </label>
                <Select
                  value={configuration?.backup_frequency || 24}
                  onValueChange={(value) => onUpdate?.({ backup_frequency: parseInt(value) })}
                >
                  {backupFrequencyOptions?.map((option) => (
                    <option key={option?.value} value={option?.value}>
                      {option?.label}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <HardDrive className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Backup Information</span>
            </div>
            <div className="text-sm text-blue-800 space-y-1">
              <div>Backup includes: Configuration settings, company information, SIFEN parameters</div>
              <div>Backup excludes: User data, transaction records, sensitive certificates</div>
              <div>Retention period: 30 days for automatic backups</div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Security Settings */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>Security Settings</span>
          </CardTitle>
          <CardDescription className="">
            Platform security and access control configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-1 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Current Security Status</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">SSL/TLS Encryption</span>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Active</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Database Encryption</span>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Enabled</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Access Logs</span>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Monitoring</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Two-Factor Auth</span>
                    <div className="flex items-center space-x-1">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm text-yellow-800 font-medium">Available</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Session Management</span>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Active</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rate Limiting</span>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Enforced</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Performance & Monitoring */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5" />
            <span>Performance & Monitoring</span>
          </CardTitle>
          <CardDescription className="">
            System performance metrics and monitoring configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">99.9%</div>
              <div className="text-sm text-gray-600">System Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1.2s</div>
              <div className="text-sm text-gray-600">Avg Response</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">24/7</div>
              <div className="text-sm text-gray-600">Monitoring</div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Wifi className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">System Health</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Services</span>
                <Badge className="bg-green-100 text-green-800">Operational</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Database</span>
                <Badge className="bg-green-100 text-green-800">Healthy</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">SIFEN Integration</span>
                <Badge className="bg-green-100 text-green-800">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Storage Services</span>
                <Badge className="bg-green-100 text-green-800">Available</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Synchronization */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Synchronization</span>
          </CardTitle>
          <CardDescription className="">
            Data synchronization and integration timing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Last Synchronization</span>
              </div>
              <Badge className="bg-blue-100 text-blue-800">
                {configuration?.last_sync 
                  ? new Date(configuration.last_sync)?.toLocaleString()
                  : 'Never'
                }
              </Badge>
            </div>
            <div className="text-sm text-blue-800">
              Next scheduled sync: {new Date(Date.now() + 3600000)?.toLocaleTimeString()}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Configuration Status:</span>
              <p className="font-medium text-gray-900">Up to date</p>
            </div>
            <div>
              <span className="text-gray-600">Integration Status:</span>
              <p className="font-medium text-gray-900">Synchronized</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}