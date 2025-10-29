// Import corregido abajo
import { Building2, Mail, Plus, Shield, Trash2, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getAvailableTenants,
  inviteUser,
  updateUserRole,
} from '../../../services/globalUserService';

export default function UserFormModal({ isOpen, onClose, onSuccess, user = null }) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'member',
    tenant_assignments: [],
    is_active: true,
  });
  const [successMsg, setSuccessMsg] = useState('');
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadTenants();
      if (user) {
        setFormData({
          full_name: user?.full_name || '',
          email: user?.email || '',
          role: user?.role || 'member',
          tenant_assignments:
            user?.tenant_assignments?.map((ta) => ({
              tenant_id: ta?.tenant?.id,
              role: ta?.role,
              permissions: ta?.permissions || {},
            })) || [],
          is_active: user?.is_active ?? true,
        });
      }
    }
  }, [isOpen, user]);

  const loadTenants = async () => {
    try {
      const data = await getAvailableTenants();
      setTenants(data || []);
    } catch (error) {
      console.error('Error loading tenants:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData?.full_name?.trim()) {
      newErrors.full_name = 'El nombre completo es obligatorio';
    }

    if (!formData?.email?.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/?.test(formData?.email)) {
      newErrors.email = 'Formato de correo inválido';
    }

    if (!formData?.role) {
      newErrors.role = 'El rol es obligatorio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      if (user) {
        // Actualizar usuario existente
        await updateUserRole(user.id, {
          full_name: formData.full_name,
          email: formData.email,
          role: formData.role,
          tenant_assignments: formData.tenant_assignments,
          is_active: formData.is_active,
        });
        setSuccessMsg('Usuario actualizado correctamente.');
      } else {
        // Crear nuevo usuario
        await inviteUser({
          ...formData,
          tenant_id: formData?.tenant_assignments?.[0]?.tenant_id,
          tenant_role: formData?.tenant_assignments?.[0]?.role,
          permissions: formData?.tenant_assignments?.[0]?.permissions,
        });
        setSuccessMsg('Usuario creado exitosamente.');
      }
      onSuccess?.();
      setTimeout(() => {
        setSuccessMsg('');
        onClose?.();
        resetForm();
      }, 1200);
    } catch (error) {
      console.error('Error saving user:', error);
      setErrors({ submit: error?.message || 'Error saving user' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: '',
      email: '',
      role: 'member',
      tenant_assignments: [],
      is_active: true,
    });
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const addTenantAssignment = () => {
    setFormData((prev) => ({
      ...prev,
      tenant_assignments: [
        ...prev?.tenant_assignments,
        { tenant_id: '', role: 'member', permissions: {} },
      ],
    }));
  };

  const removeTenantAssignment = (index) => {
    setFormData((prev) => ({
      ...prev,
      tenant_assignments: prev?.tenant_assignments?.filter((_, i) => i !== index),
    }));
  };

  const updateTenantAssignment = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      tenant_assignments: prev?.tenant_assignments?.map((assignment, i) =>
        i === index ? { ...assignment, [field]: value } : assignment
      ),
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={handleClose}></div>
        </div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  {user ? 'Editar usuario' : 'Invitar nuevo usuario'}
                </h3>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {successMsg && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-700">{successMsg}</p>
                </div>
              )}

              {errors?.submit && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700">{errors?.submit}</p>
                </div>
              )}

              <div className="space-y-6">
                {/* Información básica */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <User className="inline h-4 w-4 mr-1" />
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      value={formData?.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e?.target?.value })}
                      className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors?.full_name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ingrese el nombre completo"
                    />
                    {errors?.full_name && (
                      <p className="mt-1 text-xs text-red-600">{errors?.full_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Mail className="inline h-4 w-4 mr-1" />
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      value={formData?.email}
                      onChange={(e) => setFormData({ ...formData, email: e?.target?.value })}
                      className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors?.email ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ingrese el correo electrónico"
                    />
                    {errors?.email && <p className="mt-1 text-xs text-red-600">{errors?.email}</p>}
                  </div>
                </div>

                {/* Global Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Shield className="inline h-4 w-4 mr-1" />
                    Rol global
                  </label>
                  <select
                    value={formData?.role}
                    onChange={(e) => setFormData({ ...formData, role: e?.target?.value })}
                    className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors?.role ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="member">Miembro</option>
                    <option value="manager">Gestor</option>
                    <option value="admin">Administrador</option>
                  </select>
                  {errors?.role && <p className="mt-1 text-xs text-red-600">{errors?.role}</p>}
                </div>

                {/* Tenant Assignments */}
                {/* Estado de activación solo para edición */}
                {user && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estado del usuario
                    </label>
                    <select
                      value={formData.is_active ?? user.is_active ?? false}
                      onChange={(e) =>
                        setFormData({ ...formData, is_active: e.target.value === 'true' })
                      }
                      className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="true">Activo</option>
                      <option value="false">Inactivo</option>
                    </select>
                  </div>
                )}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      <Building2 className="inline h-4 w-4 mr-1" />
                      Asignaciones de tenant
                    </label>
                    <button
                      type="button"
                      onClick={addTenantAssignment}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar tenant
                    </button>
                  </div>

                  {formData?.tenant_assignments?.length > 0 ? (
                    <div className="space-y-3">
                      {formData?.tenant_assignments?.map((assignment, index) => (
                        <div key={index} className="border border-gray-200 rounded-md p-3">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-gray-700">
                              Asignación #{index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeTenantAssignment(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Tenant
                              </label>
                              <select
                                value={assignment?.tenant_id}
                                onChange={(e) =>
                                  updateTenantAssignment(index, 'tenant_id', e?.target?.value)
                                }
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="">Seleccionar tenant</option>
                                {tenants?.map((tenant) => (
                                  <option key={tenant?.id} value={tenant?.id}>
                                    {tenant?.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Rol
                              </label>
                              <select
                                value={assignment?.role}
                                onChange={(e) =>
                                  updateTenantAssignment(index, 'role', e?.target?.value)
                                }
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="member">Miembro</option>
                                <option value="manager">Gestor</option>
                                <option value="admin">Administrador</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-md">
                      <Building2 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Sin asignaciones de tenant</p>
                      <p className="text-xs text-gray-400">
                        El usuario solo tendrá acceso a la plataforma
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Procesando...' : user ? 'Actualizar usuario' : 'Enviar invitación'}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
