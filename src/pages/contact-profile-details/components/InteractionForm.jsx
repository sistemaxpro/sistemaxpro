import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const InteractionForm = ({ 
  contactId, 
  contactName, 
  onSave, 
  onCancel,
  interaction = null // For editing existing interactions
}) => {
  const [formData, setFormData] = useState({
    interaction_type: interaction?.interaction_type || 'call',
    interaction_status: interaction?.interaction_status || 'completed',
    subject: interaction?.subject || '',
    description: interaction?.description || '',
    scheduled_at: interaction?.scheduled_at ? 
      new Date(interaction?.scheduled_at)?.toISOString()?.slice(0, 16) : '',
    completed_at: interaction?.completed_at ? 
      new Date(interaction?.completed_at)?.toISOString()?.slice(0, 16) : 
      new Date()?.toISOString()?.slice(0, 16),
    duration_minutes: interaction?.duration_minutes || '',
    outcome: interaction?.outcome || '',
    follow_up_required: interaction?.follow_up_required || false,
    follow_up_date: interaction?.follow_up_date ? 
      new Date(interaction?.follow_up_date)?.toISOString()?.slice(0, 16) : ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const interactionTypes = [
    { value: 'call', label: 'Llamada Telefónica' },
    { value: 'email', label: 'Correo Electrónico' },
    { value: 'meeting', label: 'Reunión' },
    { value: 'note', label: 'Nota/Comentario' },
    { value: 'task', label: 'Tarea' },
    { value: 'document', label: 'Documento' },
    { value: 'social_media', label: 'Redes Sociales' }
  ];

  const statusOptions = [
    { value: 'scheduled', label: 'Programada' },
    { value: 'completed', label: 'Completada' },
    { value: 'cancelled', label: 'Cancelada' },
    { value: 'pending', label: 'Pendiente' }
  ];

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
    if (!formData?.subject?.trim()) {
      newErrors.subject = 'El asunto es requerido';
    }

    if (!formData?.description?.trim()) {
      newErrors.description = 'La descripción es requerida';
    }

    // Date validations
    if (formData?.interaction_status === 'scheduled' && !formData?.scheduled_at) {
      newErrors.scheduled_at = 'La fecha programada es requerida para interacciones programadas';
    }

    if (formData?.interaction_status === 'completed' && !formData?.completed_at) {
      newErrors.completed_at = 'La fecha de completado es requerida para interacciones completadas';
    }

    // Follow-up validation
    if (formData?.follow_up_required && !formData?.follow_up_date) {
      newErrors.follow_up_date = 'La fecha de seguimiento es requerida cuando se requiere seguimiento';
    }

    // Duration validation
    if (formData?.duration_minutes && (isNaN(formData?.duration_minutes) || formData?.duration_minutes < 0)) {
      newErrors.duration_minutes = 'La duración debe ser un número positivo';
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
        duration_minutes: formData?.duration_minutes ? parseInt(formData?.duration_minutes) : null,
        scheduled_at: formData?.scheduled_at || null,
        completed_at: formData?.completed_at || null,
        follow_up_date: formData?.follow_up_date || null
      };

      const success = await onSave?.(submitData);
      if (success) {
        onCancel?.(); // Close form on success
      }
    } catch (err) {
      console.error('Error saving interaction:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDateFieldLabel = () => {
    switch (formData?.interaction_status) {
      case 'scheduled':
        return 'Fecha Programada *';
      case 'completed':
        return 'Fecha de Completado *';
      case 'cancelled':
        return 'Fecha de Cancelación';
      default:
        return 'Fecha';
    }
  };

  const getDateFieldValue = () => {
    switch (formData?.interaction_status) {
      case 'scheduled':
        return formData?.scheduled_at;
      case 'completed':
        return formData?.completed_at;
      default:
        return formData?.completed_at;
    }
  };

  const handleDateChange = (value) => {
    switch (formData?.interaction_status) {
      case 'scheduled': handleInputChange('scheduled_at', value);
        break;
      case 'completed':
        handleInputChange('completed_at', value);
        break;
      default:
        handleInputChange('completed_at', value);
        break;
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {interaction ? 'Editar Interacción' : 'Nueva Interacción'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Contacto: {contactName}
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Interacción
                </label>
                <select
                  value={formData?.interaction_type}
                  onChange={(e) => handleInputChange('interaction_type', e?.target?.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  {interactionTypes?.map((type) => (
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
                  value={formData?.interaction_status}
                  onChange={(e) => handleInputChange('interaction_status', e?.target?.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  {statusOptions?.map((status) => (
                    <option key={status?.value} value={status?.value}>
                      {status?.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Asunto *
              </label>
              <input
                type="text"
                value={formData?.subject}
                onChange={(e) => handleInputChange('subject', e?.target?.value)}
                className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                  errors?.subject ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ej: Seguimiento propuesta comercial"
              />
              {errors?.subject && (
                <p className="mt-1 text-sm text-red-600">{errors?.subject}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción *
              </label>
              <textarea
                rows={4}
                value={formData?.description}
                onChange={(e) => handleInputChange('description', e?.target?.value)}
                className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                  errors?.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Describa los detalles de la interacción..."
              />
              {errors?.description && (
                <p className="mt-1 text-sm text-red-600">{errors?.description}</p>
              )}
            </div>

            {/* Date and Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {getDateFieldLabel()}
                </label>
                <input
                  type="datetime-local"
                  value={getDateFieldValue()}
                  onChange={(e) => handleDateChange(e?.target?.value)}
                  className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                    errors?.[formData?.interaction_status === 'scheduled' ? 'scheduled_at' : 'completed_at'] ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors?.scheduled_at && (
                  <p className="mt-1 text-sm text-red-600">{errors?.scheduled_at}</p>
                )}
                {errors?.completed_at && (
                  <p className="mt-1 text-sm text-red-600">{errors?.completed_at}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duración (minutos)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData?.duration_minutes}
                  onChange={(e) => handleInputChange('duration_minutes', e?.target?.value)}
                  className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                    errors?.duration_minutes ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="30"
                />
                {errors?.duration_minutes && (
                  <p className="mt-1 text-sm text-red-600">{errors?.duration_minutes}</p>
                )}
              </div>
            </div>

            {/* Outcome (for completed interactions) */}
            {formData?.interaction_status === 'completed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resultado
                </label>
                <textarea
                  rows={3}
                  value={formData?.outcome}
                  onChange={(e) => handleInputChange('outcome', e?.target?.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="¿Cuál fue el resultado de esta interacción?"
                />
              </div>
            )}

            {/* Follow-up */}
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData?.follow_up_required}
                  onChange={(e) => handleInputChange('follow_up_required', e?.target?.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm font-medium text-gray-700">
                  Requiere seguimiento
                </label>
              </div>

              {formData?.follow_up_required && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Seguimiento *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData?.follow_up_date}
                    onChange={(e) => handleInputChange('follow_up_date', e?.target?.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                      errors?.follow_up_date ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors?.follow_up_date && (
                    <p className="mt-1 text-sm text-red-600">{errors?.follow_up_date}</p>
                  )}
                </div>
              )}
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
              {loading ? 'Guardando...' : (interaction ? 'Actualizar' : 'Crear Interacción')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InteractionForm;