import React, { useState } from 'react';
import { XMarkIcon, BuildingOffice2Icon, CreditCardIcon } from '@heroicons/react/24/outline';

const TenantForm = ({ onSave, onCancel, tenant = null }) => {
  const [formData, setFormData] = useState({
    name: tenant?.name || '',
    ruc: tenant?.ruc || '',
    razon_social: tenant?.razon_social || '',
    plan_type: tenant?.plan_type || 'starter',
    max_users: tenant?.max_users || 5,
    storage_limit_gb: tenant?.storage_limit_gb || 10,
    api_rate_limit: tenant?.api_rate_limit || 1000,
    custom_domain: tenant?.custom_domain || '',
    tenant_settings: tenant?.tenant_settings || {},
    branding_config: tenant?.branding_config || { colors: { primary: '#3b82f6' }, theme: 'default' }
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors?.[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData?.name?.trim()) {
      newErrors.name = 'El nombre comercial es obligatorio';
    }
    
    if (!formData?.ruc?.trim()) {
      newErrors.ruc = 'El RUC es obligatorio';
    }
    
    if (!formData?.razon_social?.trim()) {
      newErrors.razon_social = 'La razón social es obligatoria';
    }
    
    if (formData?.max_users < 1) {
      newErrors.max_users = 'Debe permitir al menos un usuario';
    }
    
    if (formData?.storage_limit_gb < 1) {
      newErrors.storage_limit_gb = 'Debe permitir al menos 1 GB de almacenamiento';
    }
    
    if (formData?.api_rate_limit < 100) {
      newErrors.api_rate_limit = 'Debe permitir al menos 100 llamadas a la API';
    }

    setErrors(newErrors);
    return Object?.keys(newErrors)?.length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      const success = await onSave?.(formData);
      if (!success) {
        setErrors({ submit: 'No se pudo guardar el tenant. Intenta nuevamente.' });
      }
    } catch (error) {
      setErrors({ submit: 'Ocurrió un error. Por favor, intenta nuevamente.' });
    } finally {
      setLoading(false);
    }
  };

  // Plan options
  const planOptions = [
    { value: 'starter', label: 'Inicial', price: 'USD 29/mes', users: 5, storage: 10, api: 1000 },
    { value: 'professional', label: 'Profesional', price: 'USD 99/mes', users: 25, storage: 50, api: 5000 },
    { value: 'enterprise', label: 'Empresarial', price: 'USD 299/mes', users: 100, storage: 200, api: 20000 },
    { value: 'custom', label: 'Personalizado', price: 'Consultar', users: 'Ilimitados', storage: 'Personalizable', api: 'Personalizable' }
  ];

  // Handle plan selection
  const handlePlanSelect = (plan) => {
    const planConfig = planOptions?.find(p => p?.value === plan?.value);
    if (planConfig && plan?.value !== 'custom') {
      setFormData(prev => ({
        ...prev,
        plan_type: plan?.value,
        max_users: planConfig?.users,
        storage_limit_gb: planConfig?.storage,
        api_rate_limit: planConfig?.api
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        plan_type: plan?.value
      }));
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <BuildingOffice2Icon className="h-6 w-6 text-blue-600" />
        <h3 className="text-lg font-medium text-gray-900">Información básica</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre comercial *
          </label>
          <input
            type="text"
            value={formData?.name}
            onChange={(e) => handleChange('name', e?.target?.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors?.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Nombre visible para los usuarios"
          />
          {errors?.name && <p className="text-red-500 text-sm mt-1">{errors?.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            RUC *
          </label>
          <input
            type="text"
            value={formData?.ruc}
            onChange={(e) => handleChange('ruc', e?.target?.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors?.ruc ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ej. 80012345-6"
          />
          {errors?.ruc && <p className="text-red-500 text-sm mt-1">{errors?.ruc}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Razón social *
          </label>
          <input
            type="text"
            value={formData?.razon_social}
            onChange={(e) => handleChange('razon_social', e?.target?.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors?.razon_social ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Nombre registrado de la empresa"
          />
          {errors?.razon_social && <p className="text-red-500 text-sm mt-1">{errors?.razon_social}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dominio personalizado (opcional)
          </label>
          <input
            type="text"
            value={formData?.custom_domain}
            onChange={(e) => handleChange('custom_domain', e?.target?.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="subdominio.empresa.com"
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <CreditCardIcon className="h-6 w-6 text-blue-600" />
        <h3 className="text-lg font-medium text-gray-900">Plan y configuración</h3>
      </div>

      {/* Plan Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Selecciona un plan
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {planOptions?.map((plan) => (
            <div
              key={plan?.value}
              onClick={() => handlePlanSelect(plan)}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                formData?.plan_type === plan?.value
                  ? 'border-blue-500 bg-blue-50' :'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{plan?.label}</h4>
                <span className="text-sm text-blue-600 font-medium">{plan?.price}</span>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Usuarios incluidos: {plan?.users}</p>
                <p>
                  Almacenamiento:{' '}
                  {typeof plan?.storage === 'number' ? `${plan?.storage} GB` : plan?.storage}
                </p>
                <p>
                  Llamadas API:{' '}
                  {typeof plan?.api === 'number'
                    ? `${plan?.api?.toLocaleString('es-ES')}/mes`
                    : plan?.api}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Configuration */}
      {formData?.plan_type === 'custom' && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-4">Configuración personalizada</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuarios máximos
              </label>
              <input
                type="number"
                min="1"
                value={formData?.max_users}
                onChange={(e) => handleChange('max_users', parseInt(e?.target?.value) || 1)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors?.max_users ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors?.max_users && <p className="text-red-500 text-sm mt-1">{errors?.max_users}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Límite de almacenamiento (GB)
              </label>
              <input
                type="number"
                min="1"
                value={formData?.storage_limit_gb}
                onChange={(e) => handleChange('storage_limit_gb', parseInt(e?.target?.value) || 1)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors?.storage_limit_gb ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors?.storage_limit_gb && <p className="text-red-500 text-sm mt-1">{errors?.storage_limit_gb}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Límite de API
              </label>
              <input
                type="number"
                min="100"
                value={formData?.api_rate_limit}
                onChange={(e) => handleChange('api_rate_limit', parseInt(e?.target?.value) || 100)}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors?.api_rate_limit ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors?.api_rate_limit && <p className="text-red-500 text-sm mt-1">{errors?.api_rate_limit}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {tenant ? 'Editar tenant' : 'Registrar nuevo tenant'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-blue-100' : 'bg-gray-100'
              }`}>
                1
              </span>
              <span className="ml-2 text-sm font-medium">Datos básicos</span>
            </div>
            <div className={`w-12 h-px ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-blue-100' : 'bg-gray-100'
              }`}>
                2
              </span>
              <span className="ml-2 text-sm font-medium">Plan y configuración</span>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}

            {errors?.submit && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{errors?.submit}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-3">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Anterior
                </button>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              
              {currentStep < 2 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Siguiente
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : tenant ? 'Actualizar tenant' : 'Guardar tenant'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TenantForm;
