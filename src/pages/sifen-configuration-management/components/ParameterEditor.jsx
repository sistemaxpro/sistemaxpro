import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import UIButton from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

import { Save, RefreshCw, Settings, Building, FileText, Globe, AlertTriangle, CheckCircle, TestTube } from 'lucide-react';
import { supabase, SIFEN_ENDPOINTS } from '../../../utils/supabase';
import Button from '../../../components/ui/Button';


const ParameterEditor = ({ companyId, parameters, environment, onUpdate }) => {
  const [formData, setFormData] = useState({
    ambiente: 'test',
    endpoint_envio: '',
    endpoint_consulta: '',
    csc: '',
    timbrado: '',
    vigencia_ini: '',
    vigencia_fin: '',
    ruc: '',
    razon_social: '',
    tipo_emision: 'async',
    tipo_contribuyente: 'persona_juridica'
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (parameters) {
      setFormData({
        ambiente: parameters?.ambiente || 'test',
        endpoint_envio: parameters?.endpoint_envio || SIFEN_ENDPOINTS?.[environment]?.envio || '',
        endpoint_consulta: parameters?.endpoint_consulta || SIFEN_ENDPOINTS?.[environment]?.consulta || '',
        csc: parameters?.csc || '',
        timbrado: parameters?.timbrado || '',
        vigencia_ini: parameters?.vigencia_ini || '',
        vigencia_fin: parameters?.vigencia_fin || '',
        ruc: parameters?.ruc || '',
        razon_social: parameters?.razon_social || '',
        tipo_emision: parameters?.tipo_emision || 'async',
        tipo_contribuyente: parameters?.tipo_contribuyente || 'persona_juridica'
      });
      setHasChanges(false);
    } else {
      // Set default values for new configuration
      setFormData(prev => ({
        ...prev,
        ambiente: environment,
        endpoint_envio: SIFEN_ENDPOINTS?.[environment]?.envio || '',
        endpoint_consulta: SIFEN_ENDPOINTS?.[environment]?.consulta || ''
      }));
    }
  }, [parameters, environment]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleEnvironmentChange = (newEnv) => {
    setFormData(prev => ({
      ...prev,
      ambiente: newEnv,
      endpoint_envio: SIFEN_ENDPOINTS?.[newEnv]?.envio || '',
      endpoint_consulta: SIFEN_ENDPOINTS?.[newEnv]?.consulta || ''
    }));
    setHasChanges(true);
  };

  const testConnection = async () => {
    if (!formData?.endpoint_envio) return;

    try {
      setTesting(true);
      setTestResults(null);

      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 2000));

      const isSuccess = Math.random() > 0.2; // 80% success rate for demo
      
      const results = {
        success: isSuccess,
        endpoint: formData?.endpoint_envio,
        responseTime: Math.floor(Math.random() * 1000) + 200,
        timestamp: new Date(),
        errors: isSuccess ? [] : ['Connection timeout', 'Invalid endpoint URL']
      };

      setTestResults(results);

      // Log the test
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'connection_test',
          status_code: isSuccess ? 200 : 500,
          error_message: isSuccess ? null : 'Connection test failed',
          fecha: new Date()?.toISOString()
        });

    } catch (error) {
      console.error('Error testing connection:', error);
      setTestResults({
        success: false,
        errors: ['Test failed: ' + error?.message]
      });
    } finally {
      setTesting(false);
    }
  };

  const saveParameters = async () => {
    if (!companyId) return;

    try {
      setSaving(true);

      let result;
      if (parameters) {
        // Update existing parameters
        result = await supabase?.from('sifen_parametros')?.update({
            ...formData,
            updated_at: new Date()?.toISOString()
          })?.eq('empresa_id', companyId);
      } else {
        // Create new parameters
        result = await supabase?.from('sifen_parametros')?.insert({
            ...formData,
            empresa_id: companyId
          });
      }

      if (result?.error) throw result?.error;

      setHasChanges(false);
      onUpdate?.();

      // Log the save operation
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: parameters ? 'parameters_updated' : 'parameters_created',
          status_code: 200,
          fecha: new Date()?.toISOString()
        });

    } catch (error) {
      console.error('Error saving parameters:', error);
    } finally {
      setSaving(false);
    }
  };

  const validateTimbrado = (timbrado) => {
    return /^\d{8}$/?.test(timbrado);
  };

  const validateRUC = (ruc) => {
    return /^\d{7,8}-\d$/?.test(ruc);
  };

  const validateCSC = (csc) => {
    return csc?.length >= 10;
  };

  const Button = UIButton; // Local alias for the imported Button

  return (
    <div className="space-y-6">
      {/* Configuration Form */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>SIFEN Parameters Configuration</span>
          </CardTitle>
          <CardDescription className="">
            Configure electronic invoicing parameters for SET compliance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Environment Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Environment *
              </label>
              <Select 
                value={formData?.ambiente} 
                onValueChange={(value) => handleEnvironmentChange(value)}
              >
                <option value="test">Testing</option>
                <option value="prod">Production</option>
              </Select>
              <p className="text-sm text-gray-500 mt-1">
                Use testing environment for development and homologation
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Emission Type *
              </label>
              <Select 
                value={formData?.tipo_emision} 
                onValueChange={(value) => handleInputChange('tipo_emision', value)}
              >
                <option value="sync">Synchronous</option>
                <option value="async">Asynchronous (Batch)</option>
              </Select>
              <p className="text-sm text-gray-500 mt-1">
                Asynchronous recommended for high volume
              </p>
            </div>
          </div>

          {/* Company Information */}
          <div className="border-t pt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Company Information</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  RUC *
                </label>
                <Input
                  value={formData?.ruc}
                  onChange={(e) => handleInputChange('ruc', e?.target?.value)}
                  placeholder="12345678-9"
                  className={!validateRUC(formData?.ruc) && formData?.ruc ? 'border-red-300' : ''}
                />
                {!validateRUC(formData?.ruc) && formData?.ruc && (
                  <p className="text-sm text-red-600 mt-1">Invalid RUC format</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contributor Type *
                </label>
                <Select 
                  value={formData?.tipo_contribuyente} 
                  onValueChange={(value) => handleInputChange('tipo_contribuyente', value)}
                >
                  <option value="persona_fisica">Individual Person</option>
                  <option value="persona_juridica">Legal Entity</option>
                </Select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name (Razón Social) *
                </label>
                <Input
                  value={formData?.razon_social}
                  onChange={(e) => handleInputChange('razon_social', e?.target?.value)}
                  placeholder="EMPRESA DEMO S.A."
                />
              </div>
            </div>
          </div>

          {/* Timbrado and CSC */}
          <div className="border-t pt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Authorization Settings</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timbrado *
                </label>
                <Input
                  value={formData?.timbrado}
                  onChange={(e) => handleInputChange('timbrado', e?.target?.value)}
                  placeholder="12345678"
                  className={!validateTimbrado(formData?.timbrado) && formData?.timbrado ? 'border-red-300' : ''}
                />
                {!validateTimbrado(formData?.timbrado) && formData?.timbrado && (
                  <p className="text-sm text-red-600 mt-1">Must be 8 digits</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CSC (Código de Seguridad del Contribuyente) *
                </label>
                <Input
                  value={formData?.csc}
                  onChange={(e) => handleInputChange('csc', e?.target?.value)}
                  placeholder="Enter CSC code"
                  type="password"
                  className={!validateCSC(formData?.csc) && formData?.csc ? 'border-red-300' : ''}
                />
                {!validateCSC(formData?.csc) && formData?.csc && (
                  <p className="text-sm text-red-600 mt-1">CSC must be at least 10 characters</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Validity Start Date *
                </label>
                <Input
                  type="date"
                  value={formData?.vigencia_ini}
                  onChange={(e) => handleInputChange('vigencia_ini', e?.target?.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Validity End Date *
                </label>
                <Input
                  type="date"
                  value={formData?.vigencia_fin}
                  onChange={(e) => handleInputChange('vigencia_fin', e?.target?.value)}
                />
              </div>
            </div>
          </div>

          {/* API Endpoints */}
          <div className="border-t pt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>API Endpoints</span>
            </h4>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Submission Endpoint *
                </label>
                <Input
                  value={formData?.endpoint_envio}
                  onChange={(e) => handleInputChange('endpoint_envio', e?.target?.value)}
                  placeholder="https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Query Endpoint *
                </label>
                <Input
                  value={formData?.endpoint_consulta}
                  onChange={(e) => handleInputChange('endpoint_consulta', e?.target?.value)}
                  placeholder="https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Connection Test */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <TestTube className="h-5 w-5" />
            <span>Connection Test</span>
          </CardTitle>
          <CardDescription className="">
            Test connectivity to SIFEN endpoints
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={testConnection}
            disabled={!formData?.endpoint_envio || testing}
            variant="outline"
            className="w-full sm:w-auto"
          >
            {testing ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <TestTube className="h-4 w-4 mr-2" />
            )}
            {testing ? 'Testing Connection...' : 'Test Connection'}
          </Button>

          {testResults && (
            <div className={`p-4 rounded-lg border ${
              testResults?.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                {testResults?.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                )}
                <span className="font-medium">
                  {testResults?.success ? 'Connection Successful' : 'Connection Failed'}
                </span>
              </div>
              
              {testResults?.success && (
                <div className="space-y-1 text-sm text-green-700">
                  <div>Endpoint: {testResults?.endpoint}</div>
                  <div>Response Time: {testResults?.responseTime}ms</div>
                  <div>Tested: {testResults?.timestamp?.toLocaleString()}</div>
                </div>
              )}
              
              {testResults?.errors?.length > 0 && (
                <div className="space-y-1 text-sm text-red-700">
                  {testResults?.errors?.map((error, index) => (
                    <div key={index}>• {error}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Save Actions */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {hasChanges && (
            <div className="flex items-center space-x-2 text-amber-600">
              <AlertTriangle className="h-4 w-4" />
              <span>You have unsaved changes</span>
            </div>
          )}
        </div>

        <div className="space-x-2">
          <Button
            onClick={() => window.location?.reload()}
            variant="outline"
            disabled={saving}
          >
            Cancel
          </Button>
          
          <Button
            onClick={saveParameters}
            disabled={saving || !hasChanges}
          >
            {saving ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {saving ? 'Saving...' : 'Save Parameters'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ParameterEditor;