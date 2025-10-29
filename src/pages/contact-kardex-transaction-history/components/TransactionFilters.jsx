import React from 'react';
import { Filter, XCircle, RefreshCw } from 'lucide-react';

const TransactionFilters = ({ filters = {}, onFilterChange }) => {
  const transactionTypes = [
    { value: '', label: 'Todos los tipos' },
    { value: 'invoice', label: 'Factura' },
    { value: 'payment', label: 'Pago' },
    { value: 'credit_note', label: 'Nota de crédito' },
    { value: 'debit_note', label: 'Nota de débito' },
    { value: 'purchase', label: 'Compra' }
  ];

  const statusOptions = [
    { value: '', label: 'Todos los estados' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'completed', label: 'Completado' },
    { value: 'partial', label: 'Parcial' },
    { value: 'overdue', label: 'Vencido' },
    { value: 'cancelled', label: 'Cancelado' }
  ];

  const handleChange = (field, value) => {
    onFilterChange?.({ [field]: value });
  };

  const resetFilters = () => {
    onFilterChange?.({
      transaction_type: '',
      transaction_status: '',
      date_from: '',
      date_to: '',
      amount_min: '',
      amount_max: '',
      __refresh: Date.now()
    });
  };

  const hasActiveFilters = () => {
    return Boolean(
      filters?.transaction_type ||
      filters?.transaction_status ||
      filters?.date_from ||
      filters?.date_to ||
      filters?.amount_min ||
      filters?.amount_max
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">Filtros avanzados</h3>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters() && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              <XCircle className="h-4 w-4" />
              Limpiar filtros
            </button>
          )}
          <button
            onClick={() => onFilterChange?.({ __refresh: Date.now() })}
            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
            title="Refrescar resultados"
          >
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de transacción
          </label>
          <select
            value={filters?.transaction_type || ''}
            onChange={(e) => handleChange('transaction_type', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {transactionTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado
          </label>
          <select
            value={filters?.transaction_status || ''}
            onChange={(e) => handleChange('transaction_status', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha desde
          </label>
          <input
            type="date"
            value={filters?.date_from || ''}
            onChange={(e) => handleChange('date_from', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha hasta
          </label>
          <input
            type="date"
            value={filters?.date_to || ''}
            onChange={(e) => handleChange('date_to', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monto mínimo
          </label>
          <input
            type="number"
            min="0"
            value={filters?.amount_min || ''}
            onChange={(e) => handleChange('amount_min', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="₲ 0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monto máximo
          </label>
          <input
            type="number"
            min="0"
            value={filters?.amount_max || ''}
            onChange={(e) => handleChange('amount_max', e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="₲ 0"
          />
        </div>
      </div>

      {hasActiveFilters() && (
        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Mostrando resultados según los filtros aplicados.
        </div>
      )}
    </div>
  );
};

export default TransactionFilters;
