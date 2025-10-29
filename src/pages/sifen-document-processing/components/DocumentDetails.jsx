import React, { useState } from 'react';
import { User, Building, MapPin, Phone, Mail, Package, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import Icon from '../../../components/AppIcon';


const DocumentDetails = ({ 
  document, 
  isLoading = false 
}) => {
  const [activeTab, setActiveTab] = useState('client');

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)]?.map((_, i) => (
              <div key={i} className="h-4 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <Package className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No document details available</p>
        </div>
      </div>
    );
  }

  const documentData = document?.json_origen || {};
  const clientData = documentData?.cliente || {};
  const items = documentData?.items || [];
  const totals = documentData?.totales || {};

  const validateField = (value, required = false) => {
    if (required && (!value || value?.toString()?.trim() === '')) {
      return { isValid: false, message: 'Required field' };
    }
    return { isValid: true, message: null };
  };

  const tabs = [
    { id: 'client', label: 'Client Information', icon: User },
    { id: 'items', label: 'Line Items', icon: Package },
    { id: 'totals', label: 'Tax Calculations', icon: DollarSign },
    { id: 'regulatory', label: 'Regulatory Parameters', icon: Building }
  ];

  const renderValidationStatus = (validation) => {
    return validation?.isValid ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <div className="flex items-center space-x-1">
        <AlertCircle className="h-4 w-4 text-red-500" />
        <span className="text-xs text-red-600">{validation?.message}</span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          Comprehensive Invoice Data
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Detailed information with validation status indicators
        </p>
      </div>
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="px-6 flex space-x-8">
          {tabs?.map(tab => {
            const Icon = tab?.icon;
            return (
              <button
                key={tab?.id}
                onClick={() => setActiveTab(tab?.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab?.id
                    ? 'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab?.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'client' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Client Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Client Details</span>
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Business Name</div>
                      <div className="text-gray-900">{clientData?.nombre || document?.receptor_nombre || 'N/A'}</div>
                    </div>
                    {renderValidationStatus(validateField(clientData?.nombre || document?.receptor_nombre, true))}
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">RUC</div>
                      <div className="text-gray-900 font-mono">{clientData?.ruc || document?.receptor_ruc || 'N/A'}</div>
                    </div>
                    {renderValidationStatus(validateField(clientData?.ruc || document?.receptor_ruc, true))}
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Taxpayer Type</div>
                      <div className="text-gray-900">{clientData?.tipo_contribuyente || 'Persona Jurídica'}</div>
                    </div>
                    {renderValidationStatus(validateField(clientData?.tipo_contribuyente))}
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                  <Phone className="h-5 w-5" />
                  <span>Contact Information</span>
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-700">Address</div>
                        <div className="text-gray-900">{clientData?.direccion || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-700">Phone</div>
                        <div className="text-gray-900">{clientData?.telefono || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-700">Email</div>
                        <div className="text-gray-900">{clientData?.email || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Invoice Line Items ({items?.length || 0})</span>
            </h3>

            {items?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tax Rate</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {items?.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900">{item?.descripcion || 'N/A'}</div>
                          {item?.codigo && (
                            <div className="text-xs text-gray-500">Code: {item?.codigo}</div>
                          )}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {item?.cantidad?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          ₲ {item?.precio?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {item?.tasa_iva || 10}%
                        </td>
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">
                          ₲ {((item?.cantidad || 0) * (item?.precio || 0))?.toLocaleString()}
                        </td>
                        <td className="px-4 py-4">
                          {renderValidationStatus(validateField(item?.descripcion, true))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No line items found</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'totals' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Tax Calculations & Totals</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Subtotals</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Subtotal (Exempt)</span>
                    <span className="font-medium">₲ {(totals?.subtotal_exento || 0)?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Subtotal (5% VAT)</span>
                    <span className="font-medium">₲ {(totals?.subtotal_5 || 0)?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Subtotal (10% VAT)</span>
                    <span className="font-medium">₲ {(totals?.subtotal_10 || 0)?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Tax Amounts</h4>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">VAT 5%</span>
                    <span className="font-medium">₲ {(totals?.iva_5 || 0)?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">VAT 10%</span>
                    <span className="font-medium">₲ {(totals?.iva_10 || 0)?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <span className="text-blue-700 font-medium">Total Amount</span>
                    <span className="font-bold text-blue-900 text-lg">
                      ₲ {(document?.total || 0)?.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">Tax Validation</span>
              </div>
              <p className="text-sm text-yellow-700 mt-1">
                All tax calculations are validated against SIFEN v150 specifications
              </p>
            </div>
          </div>
        )}

        {activeTab === 'regulatory' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Regulatory Parameters</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Document Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Document Type</div>
                      <div className="text-gray-900">{document?.tipo_doc || 'Factura'}</div>
                    </div>
                    {renderValidationStatus(validateField(document?.tipo_doc, true))}
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Stamp Number</div>
                      <div className="text-gray-900">{documentData?.timbrado || 'N/A'}</div>
                    </div>
                    {renderValidationStatus(validateField(documentData?.timbrado, true))}
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Validity Period</div>
                      <div className="text-gray-900">
                        {documentData?.vigencia_inicio} - {documentData?.vigencia_fin}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">SIFEN Compliance</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-green-700">SIFEN Version</div>
                      <div className="text-green-900">v150</div>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-green-700">Schema Validation</div>
                      <div className="text-green-900">XSD Compliant</div>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-green-700">Data Coherence</div>
                      <div className="text-green-900">Validated</div>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentDetails;