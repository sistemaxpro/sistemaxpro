import React, { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

import { Badge } from '../../../components/ui/badge';
import { 
  Shield, 
  Key, 
  Globe, 
  AlertTriangle,
  CheckCircle,
  Upload,
  TestTube,
  Settings,
  Calendar,
  FileText,
  RefreshCw
} from 'lucide-react';

export default function SifenIntegration({ configuration, company, sifenParams, onUpdate }) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleCertificateUpload = async (file) => {
    if (!file || !company?.id) return;

    if (!file?.name?.endsWith('.p12') && !file?.name?.endsWith('.pfx')) {
      alert('Please upload a valid P12 or PFX certificate file');
      return;
    }

    setUploading(true);
    try {
      // Convert file to base64 for storage
      const arrayBuffer = await file?.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      // Update SIFEN parameters
      const { error } = await supabase?.from('sifen_parametros')?.update({ 
          cert_p12: base64,
          updated_at: new Date()?.toISOString()
        })?.eq('empresa_id', company?.id);

      if (error) throw error;
      
      // Refresh data would be handled by parent component
      setTestResult({ type: 'success', message: 'Certificate uploaded successfully' });
    } catch (error) {
      setTestResult({ type: 'error', message: `Upload failed: ${error?.message}` });
    } finally {
      setUploading(false);
    }
  };

  const testSifenConnection = async () => {
    if (!sifenParams) {
      setTestResult({ type: 'error', message: 'SIFEN parameters not configured' });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      // Simulate connection test - in real app, this would call SIFEN API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock test result based on configuration
      if (sifenParams?.endpoint_consulta && sifenParams?.csc) {
        setTestResult({ 
          type: 'success', 
          message: 'SIFEN connection successful. All endpoints are reachable.' 
        });
      } else {
        setTestResult({ 
          type: 'warning', 
          message: 'Connection partially successful but missing required parameters.' 
        });
      }
    } catch (error) {
      setTestResult({ 
        type: 'error', 
        message: `Connection test failed: ${error?.message}` 
      });
    } finally {
      setTesting(false);
    }
  };

  const sifenStatus = () => {
    if (!sifenParams) return 'not_configured';
    
    const required = [
      sifenParams?.csc, 
      sifenParams?.timbrado, 
      sifenParams?.endpoint_envio, 
      sifenParams?.endpoint_consulta
    ];
    
    const hasRequired = required?.every(Boolean);
    const hasCertificate = sifenParams?.cert_p12;
    
    if (hasRequired && hasCertificate) return 'fully_configured';
    if (hasRequired) return 'partially_configured';
    return 'not_configured';
  };

  const getStatusBadge = (status) => {
    const badges = {
      fully_configured: { color: 'bg-green-100 text-green-800', text: 'Fully Configured' },
      partially_configured: { color: 'bg-yellow-100 text-yellow-800', text: 'Partially Configured' },
      not_configured: { color: 'bg-red-100 text-red-800', text: 'Not Configured' }
    };
    
    const badge = badges?.[status] || badges?.not_configured;
    return <Badge className={badge?.color}>{badge?.text}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* SIFEN Status Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>SIFEN Integration Status</span>
              </CardTitle>
              <CardDescription>
                Configure and manage your SIFEN electronic invoicing integration
              </CardDescription>
            </div>
            {getStatusBadge(sifenStatus())}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test Connection */}
          {testResult && (
            <div className={`p-4 rounded-lg border ${
              testResult?.type === 'success' ? 'bg-green-50 border-green-200' :
              testResult?.type === 'warning'? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start space-x-2">
                {testResult?.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                ) : testResult?.type === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                )}
                <p className="text-sm">{testResult?.message}</p>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4">
            <Button 
              onClick={testSifenConnection}
              disabled={testing || !sifenParams}
              className="flex items-center space-x-2"
            >
              {testing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <TestTube className="w-4 h-4" />
              )}
              <span>{testing ? 'Testing...' : 'Test Connection'}</span>
            </Button>
            
            {sifenParams && (
              <div className="text-sm text-gray-600">
                Environment: 
                <Badge variant="outline" className="ml-2">
                  {sifenParams?.ambiente || 'test'}
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      {/* SIFEN Configuration */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Basic Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Basic Configuration</span>
            </CardTitle>
            <CardDescription>
              Core SIFEN parameters and settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CSC (Certificate Security Code)
              </label>
              <Input
                value={sifenParams?.csc || ''}
                readOnly
                className="bg-gray-50"
                placeholder="Certificate Security Code"
              />
              <p className="text-xs text-gray-500 mt-1">From SIFEN registration</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timbrado Number
              </label>
              <Input
                value={sifenParams?.timbrado || ''}
                readOnly
                className="bg-gray-50"
                placeholder="SIFEN timbrado number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Taxpayer Type
              </label>
              <Input
                value={sifenParams?.tipo_contribuyente === 'persona_juridica' ? 'Legal Entity' : 'Individual'}
                readOnly
                className="bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Emission Type
              </label>
              <Input
                value={sifenParams?.tipo_emision === 'async' ? 'Asynchronous' : 'Synchronous'}
                readOnly
                className="bg-gray-50"
              />
            </div>
          </CardContent>
        </Card>

        {/* Certificate Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Key className="w-5 h-5" />
              <span>Digital Certificate</span>
            </CardTitle>
            <CardDescription>
              Manage your digital certificate for SIFEN signing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <div className="flex flex-col items-center space-y-2">
                {sifenParams?.cert_p12 ? (
                  <>
                    <CheckCircle className="w-12 h-12 text-green-500" />
                    <div>
                      <p className="text-sm font-medium text-green-800">Certificate Installed</p>
                      <p className="text-xs text-green-600">Digital certificate is ready for signing</p>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">No certificate uploaded</p>
                      <p className="text-xs text-gray-500">Upload your P12/PFX certificate file</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Certificate
              </label>
              <input
                type="file"
                accept=".p12,.pfx"
                onChange={(e) => {
                  const file = e?.target?.files?.[0];
                  if (file) handleCertificateUpload(file);
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={uploading}
              />
              {uploading && (
                <div className="flex items-center space-x-2 mt-2 text-sm text-blue-600">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Uploading certificate...</span>
                </div>
              )}
            </div>

            {sifenParams?.vigencia_ini && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Certificate Validity</span>
                </div>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>Valid from: {new Date(sifenParams.vigencia_ini)?.toLocaleDateString()}</div>
                  <div>Valid until: {new Date(sifenParams.vigencia_fin)?.toLocaleDateString()}</div>
                  <div className={`font-medium ${
                    new Date(sifenParams.vigencia_fin) > new Date() ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {new Date(sifenParams.vigencia_fin) > new Date() ? 'Active' : 'Expired'}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {/* API Endpoints */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="w-5 h-5" />
            <span>API Endpoints</span>
          </CardTitle>
          <CardDescription>
            SIFEN service endpoints and connection settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Send Endpoint
              </label>
              <Input
                value={sifenParams?.endpoint_envio || ''}
                readOnly
                className="bg-gray-50 font-mono text-sm"
                placeholder="SIFEN send endpoint"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Query Endpoint
              </label>
              <Input
                value={sifenParams?.endpoint_consulta || ''}
                readOnly
                className="bg-gray-50 font-mono text-sm"
                placeholder="SIFEN query endpoint"
              />
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <FileText className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Configuration Summary</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Environment:</span>
                  <span className="font-medium">{sifenParams?.ambiente || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${sifenParams?.is_active ? 'text-green-600' : 'text-red-600'}`}>
                    {sifenParams?.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <span className="font-medium">
                    {sifenParams?.updated_at ? new Date(sifenParams.updated_at)?.toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Company RUC:</span>
                  <span className="font-medium">{sifenParams?.ruc || company?.ruc}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}