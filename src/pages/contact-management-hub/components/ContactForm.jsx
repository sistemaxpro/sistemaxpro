import React, { useState, useEffect } from 'react';
import { XMarkIcon, UserIcon, BuildingOfficeIcon, MapPinIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

const ContactForm = ({ 
  contact = null, 
  onSave, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    mobile: '',
    company_name: '',
    job_title: '',
    department: '',
    contact_type: 'client',
    status: 'active',
    street_address: '',
    city: '',
    state_province: '',
    postal_code: '',
    country: 'Paraguay',
    website: '',
    notes: '',
    priority: 3,
    credit_limit: '',
    payment_terms: '',
    tax_id: '',
    source: ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Initialize form with contact data when editing
  useEffect(() => {
    if (contact) {
      setFormData({
        first_name: contact?.first_name || '',
        last_name: contact?.last_name || '',
        email: contact?.email || '',
        phone: contact?.phone || '',
        mobile: contact?.mobile || '',
        company_name: contact?.company_name || '',
        job_title: contact?.job_title || '',
        department: contact?.department || '',
        contact_type: contact?.contact_type || 'client',
        status: contact?.status || 'active',
        street_address: contact?.street_address || '',
        city: contact?.city || '',
        state_province: contact?.state_province || '',
        postal_code: contact?.postal_code || '',
        country: contact?.country || 'Paraguay',
        website: contact?.website || '',
        notes: contact?.notes || '',
        priority: contact?.priority || 3,
        credit_limit: contact?.credit_limit || '',
        payment_terms: contact?.payment_terms || '',
        tax_id: contact?.tax_id || '',
        source: contact?.source || ''
      });
    }
  }, [contact]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors?.[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields
    if (!formData?.first_name?.trim()) {
      newErrors.first_name = 'El nombre es requerido';
    }
    if (!formData?.last_name?.trim()) {
      newErrors.last_name = 'El apellido es requerido';
    }

    // Email validation
    if (formData?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/?.test(formData?.email)) {
      newErrors.email = 'Formato de email inválido';
    }

    // Phone validation (basic)
    if (formData?.phone && formData?.phone?.length < 6) {
      newErrors.phone = 'Número de teléfono inválido';
    }

    // Credit limit validation
    if (formData?.credit_limit && isNaN(parseFloat(formData?.credit_limit))) {
      newErrors.credit_limit = 'Límite de crédito debe ser un número';
    }

    // Payment terms validation
    if (formData?.payment_terms && isNaN(parseInt(formData?.payment_terms))) {
      newErrors.payment_terms = 'Términos de pago deben ser un número de días';
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      // Prepare data for submission
      const submitData = {
        ...formData,
        credit_limit: formData?.credit_limit ? parseFloat(formData?.credit_limit) : null,
        payment_terms: formData?.payment_terms ? parseInt(formData?.payment_terms) : null,
        priority: parseInt(formData?.priority)
      };

      const success = await onSave?.(submitData);
      if (success) {
        onCancel?.(); // Close form on success
      }
    } catch (err) {
      console.error('Error al guardar contacto:', err);
    } finally {
      setLoading(false);
    }
  };

  const contactTypes = [
    { value: 'client', label: 'Cliente' },
    { value: 'supplier', label: 'Proveedor' },
    { value: 'employee', label: 'Empleado' },
    { value: 'lead', label: 'Prospecto' },
    { value: 'other', label: 'Otro' }
  ];

  const statusOptions = [
    { value: 'active', label: 'Activo' },
    { value: 'inactive', label: 'Inactivo' },
    { value: 'archived', label: 'Archivado' }
  ];

  const priorityOptions = [
    { value: 1, label: 'Alta' },
    { value: 2, label: 'Media' },
    { value: 3, label: 'Baja' }
  ];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            {contact ? 'Editar Contacto' : 'Nuevo Contacto'}
          </h3>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="space-y-8">
            {/* Personal Information */}
            <div>
              <div className="flex items-center mb-4">
                <UserIcon className="h-5 w-5 text-gray-400 mr-2" />
                <h4 className="text-md font-medium text-gray-900">Información Personal</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData?.first_name}
                    onChange={(e) => handleInputChange('first_name', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.first_name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Nombre"
                  />
                  {errors?.first_name && (
                    <p className="mt-1 text-sm text-red-600">{errors?.first_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Apellido *
                  </label>
                  <input
                    type="text"
                    value={formData?.last_name}
                    onChange={(e) => handleInputChange('last_name', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.last_name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Apellido"
                  />
                  {errors?.last_name && (
                    <p className="mt-1 text-sm text-red-600">{errors?.last_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData?.email}
                    onChange={(e) => handleInputChange('email', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.email ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="correo@ejemplo.com"
                  />
                  {errors?.email && (
                    <p className="mt-1 text-sm text-red-600">{errors?.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData?.phone}
                    onChange={(e) => handleInputChange('phone', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.phone ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="+595-21-123456"
                  />
                  {errors?.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors?.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Móvil
                  </label>
                  <input
                    type="tel"
                    value={formData?.mobile}
                    onChange={(e) => handleInputChange('mobile', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="+595-98-123456"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sitio Web
                  </label>
                  <input
                    type="url"
                    value={formData?.website}
                    onChange={(e) => handleInputChange('website', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="https://ejemplo.com"
                  />
                </div>
              </div>
            </div>

            {/* Company Information */}
            <div>
              <div className="flex items-center mb-4">
                <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-2" />
                <h4 className="text-md font-medium text-gray-900">Información de Empresa</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Empresa
                  </label>
                  <input
                    type="text"
                    value={formData?.company_name}
                    onChange={(e) => handleInputChange('company_name', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Nombre de la empresa"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cargo
                  </label>
                  <input
                    type="text"
                    value={formData?.job_title}
                    onChange={(e) => handleInputChange('job_title', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Gerente, Director, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Departamento
                  </label>
                  <input
                    type="text"
                    value={formData?.department}
                    onChange={(e) => handleInputChange('department', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Ventas, Marketing, IT, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    RUC/Tax ID
                  </label>
                  <input
                    type="text"
                    value={formData?.tax_id}
                    onChange={(e) => handleInputChange('tax_id', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="12345678-9"
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div>
              <div className="flex items-center mb-4">
                <MapPinIcon className="h-5 w-5 text-gray-400 mr-2" />
                <h4 className="text-md font-medium text-gray-900">Dirección</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    value={formData?.street_address}
                    onChange={(e) => handleInputChange('street_address', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Av. Mariscal López 1234"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    value={formData?.city}
                    onChange={(e) => handleInputChange('city', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Asunción"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Departamento/Estado
                  </label>
                  <input
                    type="text"
                    value={formData?.state_province}
                    onChange={(e) => handleInputChange('state_province', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Central"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código Postal
                  </label>
                  <input
                    type="text"
                    value={formData?.postal_code}
                    onChange={(e) => handleInputChange('postal_code', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="1001"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    País
                  </label>
                  <select
                    value={formData?.country}
                    onChange={(e) => handleInputChange('country', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    <option value="Paraguay">Paraguay</option>
                    <option value="Argentina">Argentina</option>
                    <option value="Brasil">Brasil</option>
                    <option value="Uruguay">Uruguay</option>
                    <option value="Chile">Chile</option>
                    <option value="Bolivia">Bolivia</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Classification & Financial */}
            <div>
              <div className="flex items-center mb-4">
                <CurrencyDollarIcon className="h-5 w-5 text-gray-400 mr-2" />
                <h4 className="text-md font-medium text-gray-900">Clasificación y Finanzas</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Contacto
                  </label>
                  <select
                    value={formData?.contact_type}
                    onChange={(e) => handleInputChange('contact_type', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    {contactTypes?.map((type) => (
                      <option key={type?.value} value={type?.value}>
                        {type?.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={formData?.status}
                    onChange={(e) => handleInputChange('status', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    {statusOptions?.map((status) => (
                      <option key={status?.value} value={status?.value}>
                        {status?.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prioridad
                  </label>
                  <select
                    value={formData?.priority}
                    onChange={(e) => handleInputChange('priority', parseInt(e?.target?.value))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    {priorityOptions?.map((priority) => (
                      <option key={priority?.value} value={priority?.value}>
                        {priority?.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Límite de Crédito
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData?.credit_limit}
                    onChange={(e) => handleInputChange('credit_limit', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.credit_limit ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  {errors?.credit_limit && (
                    <p className="mt-1 text-sm text-red-600">{errors?.credit_limit}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Términos de Pago (días)
                  </label>
                  <input
                    type="number"
                    value={formData?.payment_terms}
                    onChange={(e) => handleInputChange('payment_terms', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.payment_terms ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="30"
                  />
                  {errors?.payment_terms && (
                    <p className="mt-1 text-sm text-red-600">{errors?.payment_terms}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fuente
                  </label>
                  <input
                    type="text"
                    value={formData?.source}
                    onChange={(e) => handleInputChange('source', e?.target?.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Referencia, Web, Publicidad, etc."
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notas
              </label>
              <textarea
                rows={4}
                value={formData?.notes}
                onChange={(e) => handleInputChange('notes', e?.target?.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Notas adicionales sobre el contacto..."
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-6 mt-8 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Guardando...' : (contact ? 'Actualizar' : 'Crear Contacto')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactForm;
