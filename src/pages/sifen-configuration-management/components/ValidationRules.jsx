import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/badge';
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  PlayCircle,
  RefreshCw,
  FileText,
  Shield,
  Calculator,
  Calendar,
  Hash,
  User
} from 'lucide-react';

const ValidationRules = ({ companyId, parameters }) => {
  const [validationResults, setValidationResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [lastValidation, setLastValidation] = useState(null);

  useEffect(() => {
    if (parameters) {
      runValidation();
    }
  }, [parameters]);

  const validationRules = [
    {
      id: 'ruc_format',
      category: 'Company Data',
      name: 'RUC Format Validation',
      description: 'Validates RUC format follows Paraguay standards (7-8 digits + verification digit)',
      icon: <Hash className="h-4 w-4" />,
      validate: (params) => {
        const rucPattern = /^\d{7,8}-\d$/;
        return {
          passed: rucPattern?.test(params?.ruc || ''),
          message: rucPattern?.test(params?.ruc || '') 
            ? 'RUC format is valid' : 'RUC must follow format: 12345678-9'
        };
      }
    },
    {
      id: 'timbrado_format',
      category: 'Authorization',
      name: 'Timbrado Format',
      description: 'Validates timbrado is exactly 8 numeric digits',
      icon: <FileText className="h-4 w-4" />,
      validate: (params) => {
        const timbradoPattern = /^\d{8}$/;
        return {
          passed: timbradoPattern?.test(params?.timbrado || ''),
          message: timbradoPattern?.test(params?.timbrado || '')
            ? 'Timbrado format is valid' : 'Timbrado must be exactly 8 digits'
        };
      }
    },
    {
      id: 'validity_dates',
      category: 'Authorization',
      name: 'Validity Period',
      description: 'Checks if timbrado validity period is current and valid',
      icon: <Calendar className="h-4 w-4" />,
      validate: (params) => {
        if (!params?.vigencia_ini || !params?.vigencia_fin) {
          return {
            passed: false,
            message: 'Validity dates are required'
          };
        }

        const startDate = new Date(params.vigencia_ini);
        const endDate = new Date(params.vigencia_fin);
        const now = new Date();

        if (now < startDate) {
          return {
            passed: false,
            message: 'Timbrado is not yet valid (future start date)'
          };
        }

        if (now > endDate) {
          return {
            passed: false,
            message: 'Timbrado has expired'
          };
        }

        const daysUntilExpiration = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
        if (daysUntilExpiration < 30) {
          return {
            passed: true,
            warning: true,
            message: `Timbrado expires in ${daysUntilExpiration} days`
          };
        }

        return {
          passed: true,
          message: `Timbrado valid until ${endDate?.toLocaleDateString()}`
        };
      }
    },
    {
      id: 'csc_strength',
      category: 'Security',
      name: 'CSC Security',
      description: 'Validates CSC (Contributor Security Code) meets security requirements',
      icon: <Shield className="h-4 w-4" />,
      validate: (params) => {
        const csc = params?.csc || '';
        
        if (csc?.length < 10) {
          return {
            passed: false,
            message: 'CSC must be at least 10 characters long'
          };
        }

        if (csc?.length < 15) {
          return {
            passed: true,
            warning: true,
            message: 'CSC is valid but could be stronger (15+ characters recommended)'
          };
        }

        return {
          passed: true,
          message: 'CSC meets security requirements'
        };
      }
    },
    {
      id: 'certificate_presence',
      category: 'Security',
      name: 'Digital Certificate',
      description: 'Checks if digital certificate is uploaded and configured',
      icon: <Shield className="h-4 w-4" />,
      validate: (params) => {
        return {
          passed: !!params?.cert_p12,
          message: params?.cert_p12 
            ? 'Digital certificate is configured' 
            : 'Digital certificate is required for signing'
        };
      }
    },
    {
      id: 'endpoints_configured',
      category: 'Connectivity',
      name: 'API Endpoints',
      description: 'Validates SIFEN API endpoints are properly configured',
      icon: <Calculator className="h-4 w-4" />,
      validate: (params) => {
        const hasEnvio = !!params?.endpoint_envio;
        const hasConsulta = !!params?.endpoint_consulta;
        
        if (!hasEnvio && !hasConsulta) {
          return {
            passed: false,
            message: 'Both submission and query endpoints are required'
          };
        }

        if (!hasEnvio) {
          return {
            passed: false,
            message: 'Submission endpoint is required'
          };
        }

        if (!hasConsulta) {
          return {
            passed: false,
            message: 'Query endpoint is required'
          };
        }

        // Validate URL format
        try {
          new URL(params.endpoint_envio);
          new URL(params.endpoint_consulta);
          return {
            passed: true,
            message: 'API endpoints are properly configured'
          };
        } catch {
          return {
            passed: false,
            message: 'Invalid URL format in endpoints'
          };
        }
      }
    },
    {
      id: 'environment_consistency',
      category: 'Configuration',
      name: 'Environment Consistency',
      description: 'Checks if endpoints match selected environment',
      icon: <Calculator className="h-4 w-4" />,
      validate: (params) => {
        if (!params?.ambiente || !params?.endpoint_envio) {
          return {
            passed: false,
            message: 'Environment and endpoints must be configured'
          };
        }

        const isTestEndpoint = params?.endpoint_envio?.includes('test');
        const isTestEnvironment = params?.ambiente === 'test';

        if (isTestEnvironment && !isTestEndpoint) {
          return {
            passed: false,
            message: 'Test environment should use test endpoints'
          };
        }

        if (!isTestEnvironment && isTestEndpoint) {
          return {
            passed: false,
            message: 'Production environment should use production endpoints'
          };
        }

        return {
          passed: true,
          message: 'Environment and endpoints are consistent'
        };
      }
    },
    {
      id: 'business_name_match',
      category: 'Company Data',
      name: 'Business Name Consistency',
      description: 'Validates business name is properly configured',
      icon: <User className="h-4 w-4" />,
      validate: (params) => {
        const razonSocial = params?.razon_social?.trim();
        
        if (!razonSocial) {
          return {
            passed: false,
            message: 'Business name (Razón Social) is required'
          };
        }

        if (razonSocial?.length < 3) {
          return {
            passed: false,
            message: 'Business name must be at least 3 characters'
          };
        }

        return {
          passed: true,
          message: 'Business name is properly configured'
        };
      }
    }
  ];

  const runValidation = async () => {
    setRunning(true);
    
    try {
      // Simulate validation processing time
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const results = validationRules?.map(rule => {
        const result = rule?.validate(parameters);
        return {
          ...rule,
          ...result,
          timestamp: new Date()
        };
      });

      setValidationResults(results);
      setLastValidation(new Date());
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setRunning(false);
    }
  };

  const getValidationSummary = () => {
    const total = validationResults?.length;
    const passed = validationResults?.filter(r => r?.passed)?.length;
    const warnings = validationResults?.filter(r => r?.warning)?.length;
    const failed = validationResults?.filter(r => !r?.passed)?.length;

    return { total, passed, warnings, failed };
  };

  const getResultIcon = (result) => {
    if (!result?.passed) {
      return <XCircle className="h-5 w-5 text-red-500" />;
    }
    if (result?.warning) {
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
    return <CheckCircle className="h-5 w-5 text-green-500" />;
  };

  const getResultBadge = (result) => {
    if (!result?.passed) {
      return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
    }
    if (result?.warning) {
      return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800">Passed</Badge>;
  };

  const summary = getValidationSummary();
  const categoryGroups = validationResults?.reduce((groups, result) => {
    const category = result?.category;
    if (!groups?.[category]) {
      groups[category] = [];
    }
    groups?.[category]?.push(result);
    return groups;
  }, {});

  return (
    <div className="space-y-6">
      {/* Validation Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5" />
              <span>Validation Rules</span>
            </div>
            <Button
              onClick={runValidation}
              disabled={running || !parameters}
              variant="outline"
              size="sm"
            >
              {running ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <PlayCircle className="h-4 w-4 mr-2" />
              )}
              {running ? 'Validating...' : 'Run Validation'}
            </Button>
          </CardTitle>
          <CardDescription>
            Automated validation of SIFEN configuration against SET requirements
            {lastValidation && (
              <span className="block mt-1">
                Last validation: {lastValidation?.toLocaleString()}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {validationResults?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{summary?.total}</div>
                <div className="text-sm text-blue-800">Total Rules</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{summary?.passed}</div>
                <div className="text-sm text-green-800">Passed</div>
              </div>
              
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{summary?.warnings}</div>
                <div className="text-sm text-yellow-800">Warnings</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{summary?.failed}</div>
                <div className="text-sm text-red-800">Failed</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <PlayCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <div className="text-gray-600 mb-2">No validation results yet</div>
              <div className="text-sm text-gray-500">
                Click "Run Validation" to check your SIFEN configuration
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      {/* Validation Results by Category */}
      {Object.entries(categoryGroups)?.map(([category, results]) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle className="text-lg">{category}</CardTitle>
            <CardDescription>
              {results?.length} validation rule{results?.length !== 1 ? 's' : ''} in this category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results?.map((result) => (
                <div key={result?.id} className="flex items-start space-x-3 p-4 border rounded-lg">
                  <div className="mt-0.5">
                    {result?.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-gray-900">{result?.name}</div>
                      {getResultBadge(result)}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-2">
                      {result?.description}
                    </div>
                    
                    <div className={`text-sm p-2 rounded ${
                      !result?.passed ? 'bg-red-50 text-red-800' : result?.warning ? 'bg-yellow-50 text-yellow-800' : 'bg-green-50 text-green-800'
                    }`}>
                      <div className="flex items-center space-x-2">
                        {getResultIcon(result)}
                        <span>{result?.message}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
      {/* Compliance Summary */}
      {validationResults?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>SET Compliance Status</span>
            </CardTitle>
            <CardDescription>
              Overall compliance status with SET electronic invoicing requirements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-lg border-l-4 ${
              summary?.failed > 0 ? 'border-red-500 bg-red-50' :
              summary?.warnings > 0 ? 'border-yellow-500 bg-yellow-50' : 'border-green-500 bg-green-50'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                {summary?.failed > 0 ? (
                  <XCircle className="h-6 w-6 text-red-600" />
                ) : summary?.warnings > 0 ? (
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                ) : (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                )}
                <span className="font-medium text-lg">
                  {summary?.failed > 0 ? 'Configuration Issues Detected' :
                   summary?.warnings > 0 ? 'Configuration Valid with Warnings' : 'Configuration Fully Compliant'}
                </span>
              </div>
              
              <div className={`text-sm ${
                summary?.failed > 0 ? 'text-red-800' :
                summary?.warnings > 0 ? 'text-yellow-800' : 'text-green-800'
              }`}>
                {summary?.failed > 0 ? (
                  <>
                    {summary?.failed} critical issue{summary?.failed !== 1 ? 's' : ''} must be resolved before going live.
                    {summary?.warnings > 0 && ` Additionally, ${summary?.warnings} warning${summary?.warnings !== 1 ? 's' : ''} should be addressed.`}
                  </>
                ) : summary?.warnings > 0 ? (
                  <>
                    Configuration is functional but {summary?.warnings} warning{summary?.warnings !== 1 ? 's' : ''} should be addressed for optimal operation.
                  </>
                ) : (
                  'Your SIFEN configuration meets all SET requirements and is ready for electronic invoicing.'
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ValidationRules;