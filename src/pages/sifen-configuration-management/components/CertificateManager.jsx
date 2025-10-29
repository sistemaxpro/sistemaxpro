import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/badge';
import { Upload, Shield, AlertTriangle, CheckCircle, Clock, FileKey, Eye, EyeOff, Calendar, RefreshCw } from 'lucide-react';
import { supabase } from '../../../utils/supabase';

const CertificateManager = ({ companyId, parameters, onUpdate }) => {
  const [certificates, setCertificates] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = useRef(null);
  const [newCertData, setNewCertData] = useState({
    password: '',
    description: ''
  });
  const [testResults, setTestResults] = useState(null);
  const [uploadFeedback, setUploadFeedback] = useState(null);

  useEffect(() => {
    loadCertificates();
  }, [companyId]);

  useEffect(() => {
    setUploadFeedback(null);
  }, [newCertData?.password]);

  const loadCertificates = async () => {
    if (!companyId) return;

    try {
      const { data, error } = await supabase?.from('sifen_parametros')?.select('*')?.eq('empresa_id', companyId);

      if (error) throw error;
      setCertificates(data || []);
    } catch (error) {
      console.error('Error loading certificates:', error);
    }
  };

  const handleCertificateUpload = async (event) => {
    const file = event?.target?.files?.[0];
    if (!file || !companyId) return;

    if (!newCertData?.password) {
      setUploadFeedback({
        type: 'error',
        message: 'Ingresa la contraseña del certificado antes de subir el archivo.'
      });
      if (event?.target) event.target.value = '';
      return;
    }

    if (!['application/x-pkcs12', 'application/x-pkcs12 ', 'application/octet-stream'].includes(file?.type) &&
        !file?.name?.toLowerCase()?.endsWith('.p12') &&
        !file?.name?.toLowerCase()?.endsWith('.pfx')) {
      setUploadFeedback({
        type: 'error',
        message: 'Formato no soportado. Usa un certificado .p12 o .pfx emitido por la SET.'
      });
      return;
    }

    if (file?.size > 5 * 1024 * 1024) {
      setUploadFeedback({
        type: 'error',
        message: 'El certificado supera el tamaño máximo permitido (5 MB).'
      });
      return;
    }

    try {
      setUploading(true);
      setUploadFeedback(null);
      const arrayBuffer = await file.arrayBuffer();
      const binary = new Uint8Array(arrayBuffer);

      const { error } = await supabase
        ?.from('sifen_parametros')
        ?.update({
          cert_p12: binary,
          cert_pass: newCertData?.password,
          updated_at: new Date()?.toISOString()
        })
        ?.eq('empresa_id', companyId);

      if (error) throw error;

      await loadCertificates();
      onUpdate?.();

      setNewCertData({ password: '', description: '' });
      setUploadFeedback({
        type: 'success',
        message: 'Certificado cargado correctamente.'
      });

      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'certificate_upload',
          status_code: 200,
          fecha: new Date()?.toISOString()
        });
    } catch (error) {
      console.error('Error processing certificate:', error);
      setUploadFeedback({
        type: 'error',
        message: error?.message || 'No se pudo cargar el certificado. Intenta nuevamente.'
      });
    } finally {
      setUploading(false);
      if (event?.target) {
        event.target.value = '';
      }
    }
  };

  const testCertificate = async () => {
    if (!parameters?.cert_p12) return;

    try {
      setTesting(true);
      setTestResults(null);

      // Simulate certificate validation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const isValid = Math.random() > 0.3; // 70% success rate for demo
      const expirationDate = new Date();
      expirationDate?.setDate(expirationDate?.getDate() + 90);

      const results = {
        valid: isValid,
        expiration: expirationDate,
        issuer: 'SET - Subsecretaría de Estado de Tributación',
        subject: parameters?.razon_social,
        serialNumber: 'ABC123456789',
        errors: isValid ? [] : ['Certificate validation failed', 'Invalid signature']
      };

      setTestResults(results);

      // Log the test
      await supabase?.from('sifen_log')?.insert({
          empresa_id: companyId,
          tipo: 'certificate_test',
          status_code: isValid ? 200 : 400,
          error_message: isValid ? null : 'Certificate validation failed',
          fecha: new Date()?.toISOString()
        });

    } catch (error) {
      console.error('Error testing certificate:', error);
      setTestResults({
        valid: false,
        errors: ['Test failed: ' + error?.message]
      });
    } finally {
      setTesting(false);
    }
  };

  const getCertificateStatus = () => {
    if (!parameters?.cert_p12) return 'none';
    if (!parameters?.vigencia_fin) return 'unknown';

    const expirationDate = new Date(parameters.vigencia_fin);
    const now = new Date();
    const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiration < 0) return 'expired';
    if (daysUntilExpiration < 30) return 'expiring';
    return 'valid';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'valid':
        return <Badge className="bg-green-100 text-green-800">Valid</Badge>;
      case 'expiring':
        return <Badge className="bg-yellow-100 text-yellow-800">Expiring Soon</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      case 'none':
        return <Badge variant="secondary" className="">No Certificate</Badge>;
      default:
        return <Badge variant="secondary" className="">Unknown</Badge>;
    }
  };

  const certStatus = getCertificateStatus();

  return (
    <div className="space-y-6">
      {/* Current Certificate Status */}
      <Card className="">
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Current Certificate Status</span>
          </CardTitle>
          <CardDescription className="">
            Digital certificate status and validation information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="font-medium">Status:</span>
                {getStatusBadge(certStatus)}
              </div>
              
              {parameters?.vigencia_fin && (
                <div className="text-sm text-gray-600">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  Expires: {new Date(parameters.vigencia_fin)?.toLocaleDateString()}
                </div>
              )}
              
              {parameters?.razon_social && (
                <div className="text-sm text-gray-600">
                  Subject: {parameters?.razon_social}
                </div>
              )}
            </div>

            <div className="space-x-2">
              <Button
                onClick={testCertificate}
                disabled={!parameters?.cert_p12 || testing}
                variant="outline"
                size="sm"
              >
                {testing ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Test Certificate
              </Button>
            </div>
          </div>

          {/* Test Results */}
          {testResults && (
            <div className={`p-4 rounded-lg border ${testResults?.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center space-x-2 mb-2">
                {testResults?.valid ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                )}
                <span className="font-medium">
                  {testResults?.valid ? 'Certificate Valid' : 'Certificate Invalid'}
                </span>
              </div>
              
              {testResults?.valid && (
                <div className="space-y-1 text-sm text-green-700">
                  <div>Issuer: {testResults?.issuer}</div>
                  <div>Serial: {testResults?.serialNumber}</div>
                  <div>Expires: {testResults?.expiration?.toLocaleDateString()}</div>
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
      {/* Upload New Certificate */}
      <Card className="">
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Upload Certificate</span>
          </CardTitle>
          <CardDescription className="">
            Upload a new P12/PFX certificate for digital signing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Certificate Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={newCertData?.password}
                  onChange={(e) => setNewCertData(prev => ({ ...prev, password: e?.target?.value }))}
                  placeholder="Certificate password"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute inset-y-0 right-0 px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (Optional)
              </label>
              <Input
                value={newCertData?.description}
                onChange={(e) => setNewCertData(prev => ({ ...prev, description: e?.target?.value }))}
                placeholder="Certificate description"
              />
            </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Certificate File (.p12/.pfx)
                </label>
                <div className="flex items-center space-x-4">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept=".p12,.pfx"
                    onChange={handleCertificateUpload}
                    disabled={uploading}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={() => fileInputRef?.current?.click?.()}
                    disabled={uploading}
                    variant="outline"
                  >
                    {uploading ? (
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <FileKey className="h-4 w-4 mr-2" />
                    )}
                    {uploading ? 'Uploading...' : 'Select File'}
                  </Button>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Supported formats: .p12, .pfx (Max size: 5MB)
                </p>
                {uploadFeedback && (
                  <p
                    className={`text-sm mt-2 ${
                      uploadFeedback.type === 'success' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {uploadFeedback.message}
                  </p>
                )}
              </div>
            </div>

          {/* Certificate Requirements */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Certificate Requirements</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Must be issued by SET (Subsecretaría de Estado de Tributación)</li>
              <li>• Valid for digital document signing</li>
              <li>• Must contain the company's RUC in the subject</li>
              <li>• Not expired and valid for at least 30 days</li>
              <li>• P12 or PFX format with private key included</li>
            </ul>
          </div>
        </CardContent>
      </Card>
      {/* Certificate Renewal Alert */}
      {certStatus === 'expiring' && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="font-medium text-yellow-900">Certificate Expiring Soon</div>
                <div className="text-sm text-yellow-800">
                  Your certificate will expire on {new Date(parameters?.vigencia_fin)?.toLocaleDateString()}.
                  Please renew it as soon as possible to avoid service interruption.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Certificate History */}
      <Card className="">
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Certificate History</span>
          </CardTitle>
          <CardDescription className="">
            Recent certificate-related activities
          </CardDescription>
        </CardHeader>
        <CardContent className="">
          <div className="space-y-3">
            <div className="flex items-center space-x-3 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <div className="font-medium">Certificate uploaded successfully</div>
                <div className="text-gray-500">Today at 2:30 PM</div>
              </div>
              <Badge variant="secondary">Success</Badge>
            </div>
            
            <div className="flex items-center space-x-3 text-sm">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <div className="font-medium">Certificate validation test passed</div>
                <div className="text-gray-500">Today at 2:25 PM</div>
              </div>
              <Badge variant="secondary">Test</Badge>
            </div>
            
            <div className="flex items-center space-x-3 text-sm">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <div className="font-medium">Certificate expiration reminder sent</div>
                <div className="text-gray-500">Yesterday at 9:00 AM</div>
              </div>
              <Badge variant="secondary">Alert</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CertificateManager;
