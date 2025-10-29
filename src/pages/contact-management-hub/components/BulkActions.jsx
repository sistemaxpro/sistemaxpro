import React, { useState } from 'react';
import { 
  TrashIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  UserPlusIcon,
  TagIcon
} from '@heroicons/react/24/outline';

const BulkActions = ({ 
  selectedCount = 0, 
  onAction 
}) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleAction = (action) => {
    switch (action) {
      case 'delete':
        setShowConfirmDelete(true);
        break;
      case 'activate': case'deactivate': case'assign': case'tag':
        onAction?.(action);
        break;
      default:
        break;
    }
  };

  const confirmDelete = () => {
    onAction?.('delete');
    setShowConfirmDelete(false);
  };

  const cancelDelete = () => {
    setShowConfirmDelete(false);
  };

  if (selectedCount === 0) {
    return null;
  }

  return (
    <>
      <div className="flex items-center space-x-2 bg-blue-50 rounded-lg px-4 py-2 border border-blue-200">
        <div className="text-sm font-medium text-blue-800">
          {selectedCount} contacto{selectedCount !== 1 ? 's' : ''} seleccionado{selectedCount !== 1 ? 's' : ''}
        </div>
        
        <div className="flex items-center space-x-1 ml-4">
          {/* Activate */}
          <button
            onClick={() => handleAction('activate')}
            className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            title="Activar contactos"
          >
            <CheckCircleIcon className="h-3 w-3 mr-1" />
            Activar
          </button>

          {/* Deactivate */}
          <button
            onClick={() => handleAction('deactivate')}
            className="inline-flex items-center px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 rounded hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            title="Desactivar contactos"
          >
            <XCircleIcon className="h-3 w-3 mr-1" />
            Desactivar
          </button>

          {/* Assign */}
          <button
            onClick={() => handleAction('assign')}
            className="inline-flex items-center px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-100 rounded hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            title="Asignar contactos"
          >
            <UserPlusIcon className="h-3 w-3 mr-1" />
            Asignar
          </button>

          {/* Tag */}
          <button
            onClick={() => handleAction('tag')}
            className="inline-flex items-center px-2 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
            title="Etiquetar contactos"
          >
            <TagIcon className="h-3 w-3 mr-1" />
            Etiquetar
          </button>

          {/* Delete */}
          <button
            onClick={() => handleAction('delete')}
            className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
            title="Eliminar contactos"
          >
            <TrashIcon className="h-3 w-3 mr-1" />
            Eliminar
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirmDelete && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <TrashIcon className="h-6 w-6 text-red-600" />
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Confirmar Eliminación
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    ¿Está seguro de que desea eliminar {selectedCount} contacto{selectedCount !== 1 ? 's' : ''}? 
                    Esta acción no se puede deshacer.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3 mt-6">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 bg-gray-300 text-gray-800 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkActions;