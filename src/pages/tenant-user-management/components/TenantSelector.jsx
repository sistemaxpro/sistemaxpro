import React, { useState } from 'react';
import { ChevronDown, Building2, Check } from 'lucide-react';

export default function TenantSelector({ companies, selectedCompany, onCompanySelect }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!companies?.length) {
    return (
      <div className="text-sm text-gray-500">
        No companies available
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <Building2 className="h-5 w-5 text-gray-600" />
        <div className="text-left">
          <div className="text-sm font-medium text-gray-900">
            {selectedCompany?.name || 'Select Company'}
          </div>
          {selectedCompany && (
            <div className="text-xs text-gray-500">
              {selectedCompany?.subscription_status} • {selectedCompany?.tenant_memberships?.[0]?.role}
            </div>
          )}
        </div>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-2">
            {companies?.map((company) => (
              <button
                key={company?.id}
                onClick={() => {
                  onCompanySelect(company);
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 focus:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <Building2 className="h-5 w-5 text-gray-600" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-gray-900">
                      {company?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {company?.subscription_status} • {company?.tenant_memberships?.[0]?.role}
                    </div>
                  </div>
                </div>
                {selectedCompany?.id === company?.id && (
                  <Check className="h-4 w-4 text-blue-600" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}