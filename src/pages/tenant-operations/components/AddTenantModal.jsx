import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const planOptions = [
  { value: 'starter', label: 'Starter' },
  { value: 'professional', label: 'Professional' },
  { value: 'enterprise', label: 'Enterprise' }
];

const regionOptions = [
  { value: 'Paraguay', label: 'Paraguay' },
  { value: 'Argentina', label: 'Argentina' },
  { value: 'Uruguay', label: 'Uruguay' },
  { value: 'Brasil', label: 'Brasil' }
];

const initialState = {
  name: '',
  razonSocial: '',
  ruc: '',
  email: '',
  plan: 'starter',
  region: 'Paraguay'
};

const AddTenantModal = ({ isOpen, onClose, onSubmit, submitting, errorMessage }) => {
  const [formData, setFormData] = useState(initialState);

  useEffect(() => {
    if (!isOpen) {
      setFormData(initialState);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (field) => (valueOrEvent) => {
    const value = valueOrEvent?.target ? valueOrEvent.target.value : valueOrEvent;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData?.name || !formData?.razonSocial || !formData?.ruc) return;
    onSubmit?.(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border shadow-2xl rounded-2xl w-full max-w-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Registrar nueva empresa</h2>
            <p className="text-sm text-muted-foreground">
              Completa los datos para habilitar un nuevo tenant en la plataforma
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            ✕
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre Comercial"
              value={formData.name}
              onChange={handleChange('name')}
              required
              placeholder="Nombre visible en la plataforma"
            />
            <Input
              label="Razón Social"
              value={formData.razonSocial}
              onChange={handleChange('razonSocial')}
              required
              placeholder="Razón social fiscal"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="RUC"
              value={formData.ruc}
              onChange={handleChange('ruc')}
              required
              placeholder="Ej. 80012345-6"
            />
            <Input
              label="Email de contacto"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              placeholder="contacto@empresa.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Plan"
              options={planOptions}
              value={formData.plan}
              onChange={handleChange('plan')}
            />
            <Select
              label="Región"
              options={regionOptions}
              value={formData.region}
              onChange={handleChange('region')}
            />
          </div>

          {errorMessage && (
            <div className="px-4 py-3 bg-error/10 border border-error/30 text-error rounded-xl text-sm">
              {errorMessage}
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} iconName="Plus" iconPosition="left">
              Crear empresa
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTenantModal;
