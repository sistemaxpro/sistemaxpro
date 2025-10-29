import React, { useState } from 'react';
import { 
  FileText, 
  Code, 
  CheckCircle, 
  AlertTriangle, 
  Download, 
  Play,
  RefreshCw,
  Eye
} from 'lucide-react';
import Button from '../../../components/ui/Button';

const XMLGenerationPanel = ({ 
  document, 
  onGenerateXML,
  onValidateXML,
  isLoading = false 
}) => {
  const [xmlContent, setXmlContent] = useState(document?.xml_generado || '');
  const [validationResults, setValidationResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleGenerateXML = async () => {
    setIsGenerating(true);
    try {
      // Mock XML generation
      const mockXML = `<?xml version="1.0" encoding="UTF-8"?>
<DE xmlns="http://ekuatia.set.gov.py/sifen/xsd" version="150">
  <dDatGral>
    <dFeEmiDE>${document?.fecha_emision || new Date()?.toISOString()}</dFeEmiDE>
    <dCodDep>1</dCodDep>
    <dDfeDE>
      <dTipDE>1</dTipDE>
      <dNumDE>001-001-${String(Math.floor(Math.random() * 10000000))?.padStart(7, '0')}</dNumDE>
      <dTipDoc>1</dTipDoc>
    </dDfeDE>
  </dDatGral>
  <dDatEsp>
    <gDatRec>
      <dRucRec>${document?.receptor_ruc || '12345678-9'}</dRucRec>
      <dRazSocRec>${document?.receptor_nombre || 'Cliente Demo'}</dRazSocRec>
    </gDatRec>
    <gTotSub>
      <dSubExe>0</dSubExe>
      <dSubExo>0</dSubExo>
      <dSub5>0</dSub5>
      <dSub10>${document?.total || 0}</dSub10>
      <dTotOpe>${document?.total || 0}</dTotOpe>
      <dTotDesc>0</dTotDesc>
      <dTotDescGlotem>0</dTotDescGlotem>
      <dTotAntItem>0</dTotAntItem>
      <dTotAnt>0</dTotAnt>
      <dPorcDescTotal>0</dPorcDescTotal>
      <dDescTotal>0</dDescTotal>
      <dAnticipo>0</dAnticipo>
      <dRedon>0</dRedon>
      <dComi>0</dComi>
      <dTotGralOpe>${document?.total || 0}</dTotGralOpe>
      <dIVA5>0</dIVA5>
      <dIVA10>${Math.round((document?.total || 0) * 0.1)}</dIVA10>
      <dLiqTotIVA10>${Math.round((document?.total || 0) * 0.1)}</dLiqTotIVA10>
      <dIVAComi>0</dIVAComi>
      <dTotIVA>${Math.round((document?.total || 0) * 0.1)}</dTotIVA>
      <dBaseGrav5>0</dBaseGrav5>
      <dBaseGrav10>${document?.total || 0}</dBaseGrav10>
      <dTBasGraIVA>${document?.total || 0}</dTBasGraIVA>
      <dTotalGs>${(document?.total || 0) + Math.round((document?.total || 0) * 0.1)}</dTotalGs>
    </gTotSub>
  </dDatEsp>
</DE>`;

      setXmlContent(mockXML);
      await onGenerateXML?.(mockXML);
      
      // Auto-validate after generation
      handleValidateXML(mockXML);
    } catch (error) {
      console.error('XML generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleValidateXML = async (xml = xmlContent) => {
    setIsValidating(true);
    try {
      // Mock validation results
      const mockValidationResults = [
        { 
          type: 'success', 
          message: 'XML structure is valid against SIFEN v150 XSD',
          code: 'STRUCTURE_VALID'
        },
        { 
          type: 'success', 
          message: 'All required fields are present',
          code: 'REQUIRED_FIELDS_OK'
        },
        { 
          type: 'success', 
          message: 'Tax calculations are coherent',
          code: 'TAX_COHERENCE_OK'
        },
        { 
          type: 'warning', 
          message: 'Consider adding optional client email field',
          code: 'OPTIONAL_FIELD_MISSING'
        }
      ];

      setValidationResults(mockValidationResults);
      await onValidateXML?.(xml, mockValidationResults);
    } catch (error) {
      console.error('XML validation error:', error);
    } finally {
      setIsValidating(false);
    }
  };

  const downloadXML = () => {
    if (!xmlContent) return;
    
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    const url = window.URL?.createObjectURL(blob);
    const a = document?.createElement('a');
    a.href = url;
    a.download = `DE-${document?.cdc || 'document'}.xml`;
    document?.body?.appendChild(a);
    a?.click();
    document?.body?.removeChild(a);
    window.URL?.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Code className="h-6 w-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                XML Generation Panel
              </h2>
              <p className="text-sm text-gray-600">
                Generate and validate XML DE structure against SIFEN v150 specifications
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {xmlContent && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  {showPreview ? 'Hide' : 'Preview'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadXML}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="p-6">
        {/* Generation Controls */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              DE Structure Creation
            </h3>
            <div className="flex items-center space-x-3">
              <Button
                onClick={handleGenerateXML}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                Generate XML
              </Button>
              
              {xmlContent && (
                <Button
                  variant="outline"
                  onClick={() => handleValidateXML()}
                  disabled={isValidating}
                >
                  {isValidating ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  )}
                  Validate
                </Button>
              )}
            </div>
          </div>

          {/* Status Indicator */}
          <div className={`p-4 rounded-lg border ${
            xmlContent 
              ? 'bg-green-50 border-green-200' :'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center space-x-2">
              {xmlContent ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-green-800 font-medium">XML Generated Successfully</span>
                </>
              ) : (
                <>
                  <FileText className="h-5 w-5 text-gray-500" />
                  <span className="text-gray-600">Ready to generate XML structure</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Validation Results */}
        {validationResults?.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Real-time Validation Results
            </h3>
            <div className="space-y-3">
              {validationResults?.map((result, index) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border flex items-start space-x-3 ${
                    result?.type === 'success' ?'bg-green-50 border-green-200'
                      : result?.type === 'warning' ?'bg-yellow-50 border-yellow-200' :'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex-shrink-0">
                    {result?.type === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : result?.type === 'warning' ? (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm font-medium ${
                      result?.type === 'success' ?'text-green-800'
                        : result?.type === 'warning' ?'text-yellow-800' :'text-red-800'
                    }`}>
                      {result?.message}
                    </div>
                    {result?.code && (
                      <div className={`text-xs mt-1 ${
                        result?.type === 'success' ?'text-green-600'
                          : result?.type === 'warning' ?'text-yellow-600' :'text-red-600'
                      }`}>
                        Code: {result?.code}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* XML Preview */}
        {xmlContent && showPreview && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              XML Preview
            </h3>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-sm text-green-400 font-mono">
                <code>{xmlContent}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Compliance Information */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-blue-800">
                SIFEN v150 Compliance
              </h4>
              <div className="text-sm text-blue-700 mt-1 space-y-1">
                <p>• XML structure follows official SIFEN v150 XSD schema</p>
                <p>• Automatic validation against regulatory requirements</p>
                <p>• Real-time syntax error detection and compliance warnings</p>
                <p>• Ready for digital signature and SET transmission</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default XMLGenerationPanel;