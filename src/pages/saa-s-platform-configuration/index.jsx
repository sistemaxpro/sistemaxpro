import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import Button from '../../components/ui/Button';


import { Badge } from '../../components/ui/badge';
import { Settings, Building2, Palette, Shield, History, Save, RefreshCw, AlertCircle, CheckCircle, Clock, Download } from 'lucide-react';
import BrandingConfiguration from './components/BrandingConfiguration';
import CompanyInformation from './components/CompanyInformation';  
import SifenIntegration from './components/SifenIntegration';
import SystemSettings from './components/SystemSettings';
import AuditTrail from './components/AuditTrail';

export default function SaasPlatformConfiguration() {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Configuration state
  const [configuration, setConfiguration] = useState(null);
  const [company, setCompany] = useState(null);
  const [sifenParams, setSifenParams] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // System status
  const [lastSync, setLastSync] = useState(null);
  const [systemHealth, setSystemHealth] = useState('operational');

  useEffect(() => {
    if (isAuthenticated) {
      loadConfiguration();
    }
  }, [isAuthenticated]);

  const loadConfiguration = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load user's company
      const { data: companyData, error: companyError } = await supabase?.from('companies')?.select('*')?.eq('owner_id', user?.id)?.single();

      if (companyError && companyError?.code !== 'PGRST116') {
        throw companyError;
      }

      setCompany(companyData);

      if (companyData) {
        // Load platform configuration
        const { data: configData, error: configError } = await supabase?.from('platform_configurations')?.select('*')?.eq('company_id', companyData?.id)?.single();

        if (configError && configError?.code !== 'PGRST116') {
          throw configError;
        }

        setConfiguration(configData || getDefaultConfiguration(companyData?.id));

        // Load SIFEN parameters
        const { data: sifenData, error: sifenError } = await supabase?.from('sifen_parametros')?.select('*')?.eq('empresa_id', companyData?.id)?.single();

        if (sifenError && sifenError?.code !== 'PGRST116') {
          throw sifenError;
        }

        setSifenParams(sifenData);

        // Load audit logs
        await loadAuditLogs(configData?.id);
      }
    } catch (err) {
      setError(`Error loading configuration: ${err?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const loadAuditLogs = async (configId) => {
    if (!configId) return;

    try {
      const { data, error } = await supabase?.from('configuration_audit_log')?.select(`
          *,
          user_profiles(full_name)
        `)?.eq('platform_config_id', configId)?.order('created_at', { ascending: false })?.limit(50);

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (err) {
      console.error('Error loading audit logs:', err);
    }
  };

  const getDefaultConfiguration = (companyId) => ({
    company_id: companyId,
    brand_name: 'sistemax.pro ECO-SISTEMA on demand',
    brand_color: '#2563eb',
    secondary_color: '#64748b',
    environment: 'production',
    backup_enabled: true,
    backup_frequency: 24,
    company_address: '',
    company_phone: '',
    company_email: '',
    business_registration: '',
    tax_registration: ''
  });

  const saveConfiguration = async () => {
    if (!configuration || !company) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const { data, error } = await supabase?.from('platform_configurations')?.upsert({
          ...configuration,
          updated_at: new Date()?.toISOString()
        })?.select()?.single();

      if (error) throw error;

      setConfiguration(data);
      setSuccess('Configuration saved successfully');
      setLastSync(new Date());

      // Create audit log entry
      await supabase?.from('configuration_audit_log')?.insert({
          platform_config_id: data?.id,
          user_id: user?.id,
          changed_field: 'configuration_update',
          new_value: 'Configuration updated',
          change_reason: 'User configuration update'
        });

      await loadAuditLogs(data?.id);
    } catch (err) {
      setError(`Error saving configuration: ${err?.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const exportConfiguration = () => {
    const exportData = {
      company,
      configuration,
      sifen_params: sifenParams,
      exported_at: new Date()?.toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saas-config-${company?.name || 'backup'}-${new Date()?.toISOString()?.split('T')?.[0]}.json`;
    document.body?.appendChild(link);
    link?.click();
    document.body?.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const updateConfiguration = (updates) => {
    setConfiguration(prev => ({ ...prev, ...updates }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading configuration...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader className="">
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-red-500" />
              <span>Authentication Required</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="">
            <p className="text-gray-600">Please login to access the platform configuration.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Settings className="w-8 h-8 text-blue-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">SaaS Platform Configuration</h1>
                  <p className="text-sm text-gray-500">
                    Manage your platform branding, company information, and SIFEN integration
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Environment Badge */}
              <Badge variant={configuration?.environment === 'production' ? 'default' : 'secondary'} className="">
                {configuration?.environment || 'production'}
              </Badge>
              
              {/* System Status */}
              <div className="flex items-center space-x-2 text-sm">
                {systemHealth === 'operational' ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-yellow-500" />
                )}
                <span className="text-gray-600">System Status: {systemHealth}</span>
              </div>
              
              {/* Last Sync */}
              {lastSync && (
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Last sync: {new Date(lastSync)?.toLocaleTimeString()}</span>
                </div>
              )}
              
              {/* Action Buttons */}
              <Button variant="outline" onClick={exportConfiguration}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              
              <Button 
                onClick={saveConfiguration} 
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {saving ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Status Messages */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <div className="ml-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="branding" className="space-y-6" onValueChange={() => {}}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="branding" className="flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span>Branding</span>
            </TabsTrigger>
            <TabsTrigger value="company" className="flex items-center space-x-2">
              <Building2 className="w-4 h-4" />
              <span>Company</span>
            </TabsTrigger>
            <TabsTrigger value="sifen" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>SIFEN</span>
            </TabsTrigger>
            <TabsTrigger value="system" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>System</span>
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center space-x-2">
              <History className="w-4 h-4" />
              <span>Audit</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="branding" className="">
            <BrandingConfiguration 
              configuration={configuration}
              company={company}
              onUpdate={updateConfiguration}
            />
          </TabsContent>

          <TabsContent value="company" className="">
            <CompanyInformation 
              configuration={configuration}
              company={company}
              onUpdate={updateConfiguration}
            />
          </TabsContent>

          <TabsContent value="sifen" className="">
            <SifenIntegration 
              configuration={configuration}
              company={company}
              sifenParams={sifenParams}
              onUpdate={updateConfiguration}
            />
          </TabsContent>

          <TabsContent value="system" className="">
            <SystemSettings 
              configuration={configuration}
              onUpdate={updateConfiguration}
            />
          </TabsContent>

          <TabsContent value="audit" className="">
            <AuditTrail 
              auditLogs={auditLogs}
              onRefresh={() => loadAuditLogs(configuration?.id)}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}