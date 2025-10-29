import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Send, RefreshCw, Shield, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { sifenAPI, sifenProcessor } from '../../utils/supabase';
import Button from '../../components/ui/Button';
import DocumentIdentification from './components/DocumentIdentification';
import DocumentDetails from './components/DocumentDetails';
import XMLGenerationPanel from './components/XMLGenerationPanel';
import ProcessingTimeline from './components/ProcessingTimeline';

const SifenDocumentProcessing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [document, setDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingState, setProcessingState] = useState({
    generatingXML: false,
    signing: false,
    transmitting: false,
    consulting: false,
    generatingPDF: false
  });
  const [processingEvents, setProcessingEvents] = useState([]);

  useEffect(() => {
    if (id && user?.id) {
      loadDocument();
    }
  }, [id, user?.id]);

  // Real-time document updates
  useEffect(() => {
    if (!user?.id || !id) return;

    const unsubscribe = sifenAPI?.subscribeToDocuments(
      user?.id,
      (payload) => {
        if (payload?.new?.id === id) {
          setDocument(payload?.new);
        }
      }
    );

    return unsubscribe;
  }, [user?.id, id]);

  const loadDocument = async () => {
    setIsLoading(true);
    try {
      const docs = await sifenAPI?.getDocuments(user?.id, { id });
      const doc = docs?.find(d => d?.id === id);
      if (doc) {
        setDocument(doc);
      } else {
        console.error('Document not found');
        navigate('/sifen-electronic-invoicing');
      }
    } catch (error) {
      console.error('Error loading document:', error);
      navigate('/sifen-electronic-invoicing');
    } finally {
      setIsLoading(false);
    }
  };

  const addProcessingEvent = (event) => {
    setProcessingEvents(prev => [...prev, {
      ...event,
      id: Date.now()?.toString(),
      timestamp: new Date()?.toISOString()
    }]);
  };

  const handleGenerateXML = async (xmlContent) => {
    setProcessingState(prev => ({ ...prev, generatingXML: true }));
    try {
      addProcessingEvent({
        type: 'generation',
        title: 'XML Generation Started',
        description: 'Generating electronic document structure',
        status: 'in-progress',
        user: user?.email || 'User'
      });

      // Generate CDC if not exists
      let cdc = document?.cdc;
      if (!cdc) {
        cdc = await sifenProcessor?.generateCDC(document);
      }

      // Generate QR code
      const qrContent = await sifenProcessor?.generateQR(cdc, 'DEMO_CSC');

      // Update document in database
      await sifenAPI?.updateDocumentStatus(document?.id, 'pendiente', {
        xml_generado: xmlContent,
        cdc: cdc,
        qr: qrContent,
        estado_local: 'generado'
      });

      addProcessingEvent({
        type: 'generation',
        title: 'XML Generated Successfully',
        description: `CDC: ${cdc}`,
        status: 'completed',
        user: 'System'
      });

      await loadDocument(); // Refresh document data
    } catch (error) {
      console.error('XML generation error:', error);
      addProcessingEvent({
        type: 'generation',
        title: 'XML Generation Failed',
        description: error?.message,
        status: 'failed',
        user: 'System'
      });
    } finally {
      setProcessingState(prev => ({ ...prev, generatingXML: false }));
    }
  };

  const handleDigitalSignature = async () => {
    setProcessingState(prev => ({ ...prev, signing: true }));
    try {
      addProcessingEvent({
        type: 'signature',
        title: 'Digital Signature Started',
        description: 'Applying digital certificate signature',
        status: 'in-progress',
        user: user?.email || 'User'
      });

      const signedXML = await sifenProcessor?.signXML(document?.xml_generado, 'mock_certificate');

      await sifenAPI?.updateDocumentStatus(document?.id, 'pendiente', {
        xml_generado: signedXML,
        estado_local: 'firmado'
      });

      addProcessingEvent({
        type: 'signature',
        title: 'Digital Signature Applied',
        description: 'Document successfully signed with digital certificate',
        status: 'completed',
        user: 'Certificate Authority'
      });

      await loadDocument();
    } catch (error) {
      console.error('Digital signature error:', error);
      addProcessingEvent({
        type: 'signature',
        title: 'Digital Signature Failed',
        description: error?.message,
        status: 'failed',
        user: 'System'
      });
    } finally {
      setProcessingState(prev => ({ ...prev, signing: false }));
    }
  };

  const handleSETTransmission = async () => {
    setProcessingState(prev => ({ ...prev, transmitting: true }));
    try {
      addProcessingEvent({
        type: 'transmission',
        title: 'SET Transmission Started',
        description: 'Sending document to SIFEN system',
        status: 'in-progress',
        user: user?.email || 'User'
      });

      const response = await sifenProcessor?.sendToSIFEN(
        document?.xml_generado, 
        'https://sifen.set.gov.py/de/ws/sync/recepcion-de'
      );

      await sifenAPI?.updateDocumentStatus(document?.id, response?.estado, {
        nro_proceso: response?.nro_proceso,
        respuesta_set: response,
        estado_local: 'enviado'
      });

      addProcessingEvent({
        type: 'transmission',
        title: response?.success ? 'SET Transmission Successful' : 'SET Transmission Failed',
        description: response?.message,
        status: response?.success ? 'completed' : 'failed',
        user: 'SIFEN Gateway',
        processNumber: response?.nro_proceso
      });

      await loadDocument();
    } catch (error) {
      console.error('SET transmission error:', error);
      addProcessingEvent({
        type: 'transmission',
        title: 'SET Transmission Error',
        description: error?.message,
        status: 'failed',
        user: 'System'
      });
    } finally {
      setProcessingState(prev => ({ ...prev, transmitting: false }));
    }
  };

  const handleStatusConsultation = async () => {
    setProcessingState(prev => ({ ...prev, consulting: true }));
    try {
      addProcessingEvent({
        type: 'consultation',
        title: 'Status Consultation Started',
        description: 'Querying document status from SET',
        status: 'in-progress',
        user: user?.email || 'User'
      });

      const statusResponse = await sifenProcessor?.queryStatus(
        document?.nro_proceso,
        'https://sifen.set.gov.py/de/ws/consultas/consulta-de'
      );

      await sifenAPI?.updateDocumentStatus(document?.id, statusResponse?.estado, {
        respuesta_set: { ...document?.respuesta_set, ...statusResponse }
      });

      addProcessingEvent({
        type: 'consultation',
        title: 'Status Consultation Completed',
        description: `Current status: ${statusResponse?.estado}`,
        status: 'completed',
        user: 'SET System'
      });

      await loadDocument();
    } catch (error) {
      console.error('Status consultation error:', error);
      addProcessingEvent({
        type: 'consultation',
        title: 'Status Consultation Failed',
        description: error?.message,
        status: 'failed',
        user: 'System'
      });
    } finally {
      setProcessingState(prev => ({ ...prev, consulting: false }));
    }
  };

  const handleKuDEGeneration = async () => {
    setProcessingState(prev => ({ ...prev, generatingPDF: true }));
    try {
      addProcessingEvent({
        type: 'pdf_generation',
        title: 'KuDE Generation Started',
        description: 'Creating PDF with QR code',
        status: 'in-progress',
        user: user?.email || 'User'
      });

      const pdfContent = await sifenProcessor?.generateKuDE(document, document?.qr);

      // Simulate download
      const blob = new Blob([pdfContent], { type: 'application/pdf' });
      const url = window.URL?.createObjectURL(blob);
      const a = document?.createElement('a');
      a.href = url;
      a.download = `kude-${document?.cdc}.pdf`;
      document?.body?.appendChild(a);
      a?.click();
      document?.body?.removeChild(a);
      window.URL?.revokeObjectURL(url);

      addProcessingEvent({
        type: 'pdf_generation',
        title: 'KuDE Generated Successfully',
        description: 'PDF downloaded with embedded QR code',
        status: 'completed',
        user: 'System'
      });
    } catch (error) {
      console.error('KuDE generation error:', error);
      addProcessingEvent({
        type: 'pdf_generation',
        title: 'KuDE Generation Failed',
        description: error?.message,
        status: 'failed',
        user: 'System'
      });
    } finally {
      setProcessingState(prev => ({ ...prev, generatingPDF: false }));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
          <p className="text-gray-600">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost"
                onClick={() => navigate('/sifen-electronic-invoicing')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  SIFEN Document Processing
                </h1>
                <p className="text-gray-600 mt-1">
                  Individual electronic document lifecycle management
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Action Buttons */}
              {!document?.xml_generado && (
                <Button disabled>
                  <FileText className="h-4 w-4 mr-2" />
                  Generate XML First
                </Button>
              )}
              
              {document?.xml_generado && document?.estado_local !== 'firmado' && (
                <Button
                  onClick={handleDigitalSignature}
                  disabled={processingState?.signing}
                >
                  {processingState?.signing ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Shield className="h-4 w-4 mr-2" />
                  )}
                  Sign Document
                </Button>
              )}
              
              {document?.estado_local === 'firmado' && document?.estado_local !== 'enviado' && (
                <Button
                  onClick={handleSETTransmission}
                  disabled={processingState?.transmitting}
                >
                  {processingState?.transmitting ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  Send to SET
                </Button>
              )}
              
              {document?.nro_proceso && document?.estado_set === 'pendiente' && (
                <Button
                  variant="outline"
                  onClick={handleStatusConsultation}
                  disabled={processingState?.consulting}
                >
                  {processingState?.consulting ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Check Status
                </Button>
              )}
              
              {document?.estado_set === 'aprobado' && (
                <Button
                  onClick={handleKuDEGeneration}
                  disabled={processingState?.generatingPDF}
                >
                  {processingState?.generatingPDF ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Download KuDE
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 gap-8">
          {/* Document Identification */}
          <DocumentIdentification 
            document={document}
            isLoading={false}
          />

          {/* Document Details */}
          <DocumentDetails 
            document={document}
            isLoading={false}
          />

          {/* XML Generation Panel */}
          <XMLGenerationPanel 
            document={document}
            onGenerateXML={handleGenerateXML}
            onValidateXML={() => {}}
            isLoading={processingState?.generatingXML}
          />

          {/* Processing Timeline */}
          <ProcessingTimeline 
            document={document}
            processingEvents={processingEvents}
            isLoading={false}
          />
        </div>
      </div>
    </div>
  );
};

export default SifenDocumentProcessing;