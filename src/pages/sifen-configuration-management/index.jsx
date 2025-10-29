import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  FileText,
  Key,
  RefreshCw,
  Settings,
  Shield,
} from 'lucide-react';
import Select from '../../components/ui/Select';
import { Badge } from '../../components/ui/badge';
import { sifenService, supabase } from '../../utils/supabase';
import { useAuth } from '../../hooks/useAuth';
import ActivityLogs from './components/ActivityLogs';
import BackupRestore from './components/BackupRestore';
import CertificateManager from './components/CertificateManager';
import ParameterEditor from './components/ParameterEditor';
import SystemHealth from './components/SystemHealth';
import ValidationRules from './components/ValidationRules';

const SifenConfigurationManagement = () => {
  const [activeTab, setActiveTab] = useState('parameters');
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [sifenParams, setSifenParams] = useState(null);
  const [environment, setEnvironment] = useState('test');
  const [lastSync, setLastSync] = useState(null);
  const [systemStatus, setSystemStatus] = useState('loading');
  const [companyOptions, setCompanyOptions] = useState([]);
  const { user } = useAuth();

  // Load companies and initial data
  useEffect(() => {
    if (user?.id) {
      loadCompanies();
      checkSystemStatus();
    }
  }, [user?.id]);

  // Load SIFEN parameters when company changes
  useEffect(() => {
    if (selectedCompany) {
      loadSifenParameters();
    }
  }, [selectedCompany]);

  const loadCompanies = async () => {
    if (!user?.id) return;

    try {
      const [{ data: ownedCompanies, error: ownedError }, { data: membershipCompanies, error: membershipError }] =
        await Promise.all([
          supabase
            ?.from('companies')
            ?.select('*')
            ?.eq('owner_id', user?.id)
            ?.order('name'),
          supabase
            ?.from('companies')
            ?.select(`
              *,
              tenant_memberships!inner(user_id, is_active)
            `)
            ?.eq('tenant_memberships.user_id', user?.id)
            ?.eq('tenant_memberships.is_active', true)
            ?.order('name'),
        ]);

      if (ownedError) throw ownedError;
      if (membershipError) throw membershipError;

      const companyMap = new Map();

      (ownedCompanies || []).forEach((company) => {
        if (company?.id) {
          companyMap.set(company.id, { ...company, _isOwner: true });
        }
      });

      (membershipCompanies || []).forEach((company) => {
        if (company?.id && !companyMap.has(company.id)) {
          companyMap.set(company.id, { ...company, _isOwner: company?.owner_id === user?.id });
        }
      });

      const allCompanies = Array.from(companyMap.values()).sort((a, b) =>
        (a?.name || '').localeCompare(b?.name || '')
      );

      setCompanies(allCompanies);

      const options =
        allCompanies?.map((company) => ({
          value: company?.id,
          label: `${company?.name || 'Empresa sin nombre'}${
            company?.ruc ? ` · RUC ${company?.ruc}` : ''
          }${company?._isOwner ? ' · SaaS' : ''}`,
        })) || [];

      setCompanyOptions(options);

      if (!selectedCompany && allCompanies?.length > 0) {
        const preferred = allCompanies.find((company) => company?._isOwner) || allCompanies[0];
        setSelectedCompany(preferred?.id);
      }
    } catch (error) {
      console.error('Error loading companies:', error);
      setCompanies([]);
      setCompanyOptions([]);
    }
  };

  const loadSifenParameters = async () => {
    if (!selectedCompany) return;

    try {
      setLoading(true);
      const { data, error } = await sifenService?.getParameters(selectedCompany);

      if (error && error?.code !== 'PGRST116') {
        // Not found is OK
        console.error('Error loading SIFEN parameters:', error);
      }

      setSifenParams(data);
      setEnvironment(data?.ambiente || 'test');
    } catch (error) {
      console.error('Error loading SIFEN parameters:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkSystemStatus = async () => {
    try {
      // Check database connectivity
      const { error } = await supabase?.from('sifen_parametros')?.select('count')?.limit(1);
      setSystemStatus(error ? 'error' : 'healthy');
      setLastSync(new Date());
    } catch (error) {
      setSystemStatus('error');
      console.error('System health check failed:', error);
    }
  };

  const handleEnvironmentSwitch = async (newEnv) => {
    if (!selectedCompany) return;

    try {
      const { error } = await supabase
        ?.from('sifen_parametros')
        ?.update({ ambiente: newEnv })
        ?.eq('empresa_id', selectedCompany);

      if (error) throw error;

      setEnvironment(newEnv);
      await loadSifenParameters();
    } catch (error) {
      console.error('Error switching environment:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">SIFEN Configuration Management</h1>
              <p className="text-gray-600 mt-2">
                Manage electronic invoicing parameters and certificates for SET compliance
              </p>
            </div>

            <div className="flex items-center space-x-4">
              {/* Environment Selector */}
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Environment:</span>
                <Select
                  value={environment}
                  onChange={handleEnvironmentSwitch}
                  options={[
                    { value: 'test', label: 'Testing' },
                    { value: 'prod', label: 'Production' },
                  ]}
                  className="w-36"
                />
                <Badge variant={environment === 'prod' ? 'destructive' : 'secondary'} className="">
                  {environment === 'prod' ? 'LIVE' : 'TEST'}
                </Badge>
              </div>

              {/* System Status */}
              <div className="flex items-center space-x-2 text-sm">
                {getStatusIcon(systemStatus)}
                <span className="text-gray-600">
                  Last sync: {lastSync ? lastSync?.toLocaleTimeString() : 'Never'}
                </span>
              </div>

              <Button
                onClick={checkSystemStatus}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Refresh</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Company Selector */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Select Company
                </label>
                <Select
                  value={selectedCompany || ''}
                  onChange={(value) => setSelectedCompany(value || null)}
                  options={companyOptions}
                  placeholder="Select a company..."
                  className="w-full max-w-md"
                />
              </div>

              {selectedCompany && sifenParams && (
                <div className="text-sm text-gray-600">
                  <div className="font-medium">
                    {companies?.find((c) => c?.id === selectedCompany)?.name}
                  </div>
                  <div>Timbrado: {sifenParams?.timbrado}</div>
                  <div>
                    Valid: {sifenParams?.vigencia_ini} to {sifenParams?.vigencia_fin}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {selectedCompany ? (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-6"
            defaultValue="parameters"
          >
            <TabsList className="grid grid-cols-6 w-full">
              <TabsTrigger value="parameters" className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>Parameters</span>
              </TabsTrigger>
              <TabsTrigger value="certificates" className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>Certificates</span>
              </TabsTrigger>
              <TabsTrigger value="validation" className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Validation</span>
              </TabsTrigger>
              <TabsTrigger value="backup" className="flex items-center space-x-2">
                <Database className="h-4 w-4" />
                <span>Backup</span>
              </TabsTrigger>
              <TabsTrigger value="health" className="flex items-center space-x-2">
                <Activity className="h-4 w-4" />
                <span>Health</span>
              </TabsTrigger>
              <TabsTrigger value="logs" className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Logs</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="parameters" className="">
              <ParameterEditor
                companyId={selectedCompany}
                parameters={sifenParams}
                environment={environment}
                onUpdate={loadSifenParameters}
              />
            </TabsContent>

            <TabsContent value="certificates" className="">
              <CertificateManager
                companyId={selectedCompany}
                parameters={sifenParams}
                onUpdate={loadSifenParameters}
              />
            </TabsContent>

            <TabsContent value="validation" className="">
              <ValidationRules companyId={selectedCompany} parameters={sifenParams} />
            </TabsContent>

            <TabsContent value="backup" className="">
              <BackupRestore companyId={selectedCompany} environment={environment} />
            </TabsContent>

            <TabsContent value="health" className="">
              <SystemHealth
                companyId={selectedCompany}
                environment={environment}
                onStatusChange={setSystemStatus}
              />
            </TabsContent>

            <TabsContent value="logs" className="">
              <ActivityLogs companyId={selectedCompany} />
            </TabsContent>
          </Tabs>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Key className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Company Selected</h3>
              <p className="text-gray-600">
                Please select a company to manage SIFEN configuration and certificates.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Demo Credentials Section */}
        <Card className="mt-8 border-blue-200 bg-blue-50">
          <CardHeader className="">
            <CardTitle className="text-blue-800 flex items-center space-x-2">
              <Key className="h-5 w-5" />
              <span>Demo Credentials</span>
            </CardTitle>
            <CardDescription className="text-blue-700">
              Use these credentials to test the SIFEN configuration system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="font-medium text-blue-800">Admin Access:</div>
                <div className="text-sm text-blue-700">
                  <div>Email: sifen@empresa.com.py</div>
                  <div>Password: sifen123</div>
                  <div>Role: Administrator</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="font-medium text-blue-800">Company Info:</div>
                <div className="text-sm text-blue-700">
                  <div>Company: Empresa Demo SIFEN</div>
                  <div>RUC: 80012345-1</div>
                  <div>Environment: Test</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SifenConfigurationManagement;
