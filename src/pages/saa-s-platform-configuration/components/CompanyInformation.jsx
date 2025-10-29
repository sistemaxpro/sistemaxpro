import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Input from '../../../components/ui/Input';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  FileText,
  CreditCard
} from 'lucide-react';

export default function CompanyInformation({ configuration, company, onUpdate }) {
  return (
    <div className="space-y-6">
      {/* Basic Company Information */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" />
            <span>Company Details</span>
          </CardTitle>
          <CardDescription className="">
            Manage your company's basic information and legal details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name
              </label>
              <Input
                value={company?.name || ''}
                readOnly
                className="bg-gray-50"
                placeholder="Company name from registration"
              />
              <p className="text-xs text-gray-500 mt-1">
                Contact support to modify company name
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Legal Name (Razón Social)
              </label>
              <Input
                value={company?.razon_social || ''}
                readOnly
                className="bg-gray-50"
                placeholder="Legal company name"
              />
              <p className="text-xs text-gray-500 mt-1">
                From company registration
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tax ID (RUC)
              </label>
              <Input
                value={company?.ruc || ''}
                readOnly
                className="bg-gray-50"
                placeholder="Company RUC number"
              />
              <p className="text-xs text-gray-500 mt-1">
                Tax identification number
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Registration
              </label>
              <Input
                value={configuration?.business_registration || ''}
                onChange={(e) => onUpdate?.({ business_registration: e?.target?.value })}
                placeholder="Business registration number"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Contact Information */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Phone className="w-5 h-5" />
            <span>Contact Information</span>
          </CardTitle>
          <CardDescription className="">
            Company contact details for customer support and communications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              Business Address
            </label>
            <Input
              value={configuration?.company_address || ''}
              onChange={(e) => onUpdate?.({ company_address: e?.target?.value })}
              placeholder="Full business address including city and postal code"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Phone Number
              </label>
              <Input
                value={configuration?.company_phone || ''}
                onChange={(e) => onUpdate?.({ company_phone: e?.target?.value })}
                placeholder="+595 21 123-4567"
                type="tel"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Contact Email
              </label>
              <Input
                value={configuration?.company_email || ''}
                onChange={(e) => onUpdate?.({ company_email: e?.target?.value })}
                placeholder="contact@yourcompany.com"
                type="email"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Additional Registration Details */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Legal & Tax Information</span>
          </CardTitle>
          <CardDescription className="">
            Additional legal and tax registration information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CreditCard className="w-4 h-4 inline mr-2" />
              Tax Registration Details
            </label>
            <Input
              value={configuration?.tax_registration || ''}
              onChange={(e) => onUpdate?.({ tax_registration: e?.target?.value })}
              placeholder="Additional tax registration information"
            />
            <p className="text-xs text-gray-500 mt-1">
              Additional tax identification or registration numbers
            </p>
          </div>
          
          {/* Company Registration Info - Read Only */}
          <div className="bg-gray-50 rounded-lg p-4 border">
            <h4 className="font-medium text-gray-900 mb-3">Registration Summary</h4>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Registered Name:</span>
                <p className="font-medium">{company?.razon_social || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-gray-600">RUC Number:</span>
                <p className="font-medium">{company?.ruc || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-gray-600">Registration Date:</span>
                <p className="font-medium">
                  {company?.created_at ? new Date(company.created_at)?.toLocaleDateString() : 'Not available'}
                </p>
              </div>
              <div>
                <span className="text-gray-600">Last Updated:</span>
                <p className="font-medium">
                  {company?.updated_at ? new Date(company.updated_at)?.toLocaleDateString() : 'Not available'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Configuration Status */}
      <Card>
        <CardHeader className="">
          <CardTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" />
            <span>Configuration Status</span>
          </CardTitle>
          <CardDescription className="">
            Overview of your company information completion
          </CardDescription>
        </CardHeader>
        <CardContent className="">
          <div className="space-y-3">
            {[
              { label: 'Business Address', value: configuration?.company_address },
              { label: 'Phone Number', value: configuration?.company_phone },
              { label: 'Contact Email', value: configuration?.company_email },
              { label: 'Business Registration', value: configuration?.business_registration },
              { label: 'Tax Registration', value: configuration?.tax_registration }
            ]?.map((item, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <span className="text-sm text-gray-600">{item?.label}</span>
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                  item?.value ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {item?.value ? 'Completed' : 'Pending'}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Overall Completion</span>
              <span className="text-sm font-medium text-gray-900">
                {Math.round((
                  [configuration?.company_address, configuration?.company_phone, configuration?.company_email, configuration?.business_registration, configuration?.tax_registration]?.filter(Boolean)?.length / 5
                ) * 100)}%
              </span>
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${Math.round((
                    [configuration?.company_address, configuration?.company_phone, configuration?.company_email, configuration?.business_registration, configuration?.tax_registration]?.filter(Boolean)?.length / 5
                  ) * 100)}%`
                }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}