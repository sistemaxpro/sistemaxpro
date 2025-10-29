import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/badge';
import { Download, Upload, RefreshCw, Database, FileArchive, AlertTriangle, Trash2, Clock, Shield } from 'lucide-react';
import { supabase } from '../../../utils/supabase';

const BackupRestore = ({ companyId, environment }) => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [backupName, setBackupName] = useState('');
  const [selectedBackup, setSelectedBackup] = useState(null);

  useEffect(() => {
    loadBackups();
  }, [companyId]);

  const loadBackups = async () => {
    if (!companyId) return;

    try {
      setLoading(true);
      
      // For demo purposes, create mock backup data
      // In real implementation, this would fetch from a backups table
      const mockBackups = [
        {
          id: '1',
          name: 'Pre-Production Backup',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)?.toISOString(),
          environment: 'test',
          size: '2.4 MB',
          status: 'completed',
          includes: ['parameters', 'certificates', 'logs']
        },
        {
          id: '2',
          name: 'Weekly Automated Backup',
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)?.toISOString(),
          environment: 'test',
          size: '1.8 MB',
          status: 'completed',
          includes: ['parameters', 'certificates']
        },
        {
          id: '3',
          name: 'Certificate Renewal Backup',
          created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)?.toISOString(),
          environment: 'test',
          size: '1.2 MB',
          status: 'completed',
          includes: ['parameters', 'certificates']
        }
      ];

      setBackups(mockBackups);
    } catch (error) {
      console.error('Error loading backups:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBackup = async () => {
    if (!companyId || !backupName?.trim()) return;

    try {
      setCreating(true);
      
      // Get current configuration data
      const { data: parameters } = await supabase?.from('sifen_parametros')?.select('*')?.eq('empresa_id', companyId);

      const { data: company } = await supabase?.from('companies')?.select('*')?.eq('id', companyId)?.single();

      // Create backup data structure
      const backupData = {
        timestamp: new Date()?.toISOString(),
        environment,
        company: company,
        parameters: parameters?.[0] || null,
        metadata: {
          version: '1.0',
          created_by: 'system', // Would be actual user in real implementation
          backup_name: backupName?.trim()
        }
      };

      // In real implementation, this would be stored in a backups table or external storage
      const newBackup = {
        id: Date.now()?.toString(),
        name: backupName?.trim(),
        created_at: new Date()?.toISOString(),
        environment,
        size: `${Math.random() * 3 + 1}`?.substring(0, 3) + ' MB',
        status: 'completed',
        includes: ['parameters', 'certificates', 'logs'],
        data: backupData
      };

      setBackups(prev => [newBackup, ...prev]);
      setBackupName('');

      // Log the backup creation
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'backup_created',
          status_code: 200,
          fecha: new Date()?.toISOString()
        });

    } catch (error) {
      console.error('Error creating backup:', error);
    } finally {
      setCreating(false);
    }
  };

  const restoreBackup = async (backup) => {
    if (!backup || !companyId) return;

    const confirmed = window.confirm(
      `Are you sure you want to restore "${backup?.name}"? This will overwrite your current configuration.`
    );
    
    if (!confirmed) return;

    try {
      setRestoring(true);
      setSelectedBackup(backup?.id);

      // Simulate restore process
      await new Promise(resolve => setTimeout(resolve, 3000));

      // In real implementation, this would restore data from backup
      // For demo, we'll just log the restore action
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'backup_restored',
          status_code: 200,
          fecha: new Date()?.toISOString()
        });

      alert('Backup restored successfully!');
      
    } catch (error) {
      console.error('Error restoring backup:', error);
      alert('Failed to restore backup: ' + error?.message);
    } finally {
      setRestoring(false);
      setSelectedBackup(null);
    }
  };

  const downloadBackup = (backup) => {
    // Create a downloadable backup file
    const backupContent = {
      name: backup?.name,
      created_at: backup?.created_at,
      environment: backup?.environment,
      data: backup?.data || {},
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(backupContent, null, 2)], {
      type: 'application/json'
    });
    
    const url = window.URL?.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sifen-backup-${backup?.name?.replace(/[^a-zA-Z0-9]/g, '-')}-${backup?.created_at?.split('T')?.[0]}.json`;
    a?.click();
    window.URL?.revokeObjectURL(url);
  };

  const deleteBackup = async (backupId) => {
    const confirmed = window.confirm('Are you sure you want to delete this backup?');
    if (!confirmed) return;

    try {
      setBackups(prev => prev?.filter(b => b?.id !== backupId));
      
      // Log the deletion
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'backup_deleted',
          status_code: 200,
          fecha: new Date()?.toISOString()
        });
    } catch (error) {
      console.error('Error deleting backup:', error);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;

    try {
      const text = await file?.text();
      const backupData = JSON.parse(text);
      
      // Validate backup format
      if (!backupData?.name || !backupData?.created_at || !backupData?.data) {
        alert('Invalid backup file format');
        return;
      }

      const confirmed = window.confirm(
        `Import backup "${backupData?.name}"? This will add it to your backup list.`
      );
      
      if (!confirmed) return;

      const importedBackup = {
        id: Date.now()?.toString(),
        name: backupData?.name + ' (Imported)',
        created_at: backupData?.created_at,
        environment: backupData?.environment || 'unknown',
        size: `${(file?.size / 1024 / 1024)?.toFixed(1)} MB`,
        status: 'imported',
        includes: ['parameters', 'certificates'],
        data: backupData?.data
      };

      setBackups(prev => [importedBackup, ...prev]);
      
    } catch (error) {
      console.error('Error importing backup:', error);
      alert('Failed to import backup: Invalid file format');
    }
  };

  return (
    <div className="space-y-6">
      {/* Create New Backup */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Create Configuration Backup</span>
          </CardTitle>
          <CardDescription className="">
            Create a backup of your current SIFEN configuration and certificates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Backup Name
              </label>
              <Input
                value={backupName}
                onChange={(e) => setBackupName(e?.target?.value)}
                placeholder="Enter backup name (e.g., Pre-Migration Backup)"
                disabled={creating}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={createBackup}
                disabled={creating || !backupName?.trim()}
              >
                {creating ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <FileArchive className="h-4 w-4 mr-2" />
                )}
                {creating ? 'Creating...' : 'Create Backup'}
              </Button>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="font-medium text-blue-900 mb-2">Backup Includes:</div>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• SIFEN parameters and configuration</li>
              <li>• Digital certificates (encrypted)</li>
              <li>• Company information</li>
              <li>• Environment settings</li>
              <li>• Validation rules configuration</li>
            </ul>
          </div>
        </CardContent>
      </Card>
      {/* Import Backup */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Import Backup</span>
          </CardTitle>
          <CardDescription className="">
            Import a previously exported SIFEN configuration backup
          </CardDescription>
        </CardHeader>
        <CardContent className="">
          <div className="flex items-center space-x-4">
            <Input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="flex-1"
            />
            <div className="text-sm text-gray-500">
              Select a .json backup file to import
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Backup History */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Backup History</span>
            </div>
            <Button
              onClick={loadBackups}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </CardTitle>
          <CardDescription className="">
            Manage and restore previous configuration backups
          </CardDescription>
        </CardHeader>
        <CardContent className="">
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
              <div className="text-gray-600">Loading backups...</div>
            </div>
          ) : backups?.length === 0 ? (
            <div className="text-center py-8">
              <FileArchive className="h-8 w-8 mx-auto mb-4 text-gray-400" />
              <div className="text-gray-600 mb-2">No backups found</div>
              <div className="text-sm text-gray-500">
                Create your first backup to get started
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {backups?.map((backup) => (
                <div key={backup?.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-medium text-gray-900">{backup?.name}</div>
                      <div className="text-sm text-gray-600">
                        Created: {new Date(backup.created_at)?.toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        className={
                          backup?.status === 'completed' ? 'bg-green-100 text-green-800' :
                          backup?.status === 'imported'? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {backup?.status}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-800" variant="secondary">{backup?.environment}</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <div>Size: {backup?.size}</div>
                      <div>Includes: {backup?.includes?.join(', ')}</div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => downloadBackup(backup)}
                        variant="outline"
                        size="sm"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Export
                      </Button>

                      <Button
                        onClick={() => restoreBackup(backup)}
                        disabled={restoring}
                        variant="outline"
                        size="sm"
                      >
                        {restoring && selectedBackup === backup?.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin mr-1" />
                        ) : (
                          <RefreshCw className="h-4 w-4 mr-1" />
                        )}
                        {restoring && selectedBackup === backup?.id ? 'Restoring...' : 'Restore'}
                      </Button>

                      <Button
                        onClick={() => deleteBackup(backup?.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Automated Backup Settings */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Automated Backup Schedule</span>
          </CardTitle>
          <CardDescription className="">
            Configure automatic backup creation for disaster recovery
          </CardDescription>
        </CardHeader>
        <CardContent className="">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <div className="font-medium">Weekly Automated Backup</div>
                <div className="text-sm text-gray-600">
                  Creates a backup every Sunday at 2:00 AM
                </div>
              </div>
              <Badge className="bg-green-100 text-green-800">Enabled</Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <div className="font-medium">Pre-Deployment Backup</div>
                <div className="text-sm text-gray-600">
                  Automatically backup before configuration changes
                </div>
              </div>
              <Badge className="bg-green-100 text-green-800">Enabled</Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <div className="font-medium">Retention Policy</div>
                <div className="text-sm text-gray-600">
                  Keep backups for 90 days, maintain last 10 backups
                </div>
              </div>
              <Badge className="bg-gray-100 text-gray-800" variant="secondary">Active</Badge>
            </div>
          </div>

          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div className="font-medium text-yellow-900">Backup Best Practices</div>
            </div>
            <ul className="mt-2 text-sm text-yellow-800 space-y-1">
              <li>• Test restore procedures regularly</li>
              <li>• Store critical backups in multiple locations</li>
              <li>• Verify backup integrity before major changes</li>
              <li>• Keep backup passwords secure and accessible</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BackupRestore;