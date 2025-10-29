import React, { useState, useMemo } from 'react';
import { X, Loader2, CheckCircle2, Clock, FileText, Pencil } from 'lucide-react';
import ContactService from '../../../utils/contactService';

const statusOptions = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'completed', label: 'Completado' },
  { value: 'partial', label: 'Parcial' },
  { value: 'overdue', label: 'Vencido' },
  { value: 'cancelled', label: 'Cancelado' }
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat('es-PY', {
    style: 'currency',
    currency: 'PYG',
    minimumFractionDigits: 0
  }).format(amount || 0);

const formatDate = (value) => {
  if (!value) return 'Sin registrar';
  return new Date(value).toLocaleString('es-PY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const TransactionDetailsModal = ({ transaction, contact, onClose, onTransactionUpdated }) => {
  const [status, setStatus] = useState(transaction?.transaction_status || 'pending');
  const [notes, setNotes] = useState(transaction?.notes || '');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const typeLabel = useMemo(() => {
    const map = {
      invoice: 'Factura',
      payment: 'Pago',
      credit_note: 'Nota de crédito',
      debit_note: 'Nota de débito',
      purchase: 'Compra'
    };
    return map[transaction?.transaction_type] || 'Transacción';
  }, [transaction]);

  const handleUpdate = async (event) => {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      await ContactService.updateTransaction(transaction?.id, {
        transaction_status: status,
        notes: notes || null
      });
      setFeedback({ type: 'success', message: 'Transacción actualizada correctamente.' });
      onTransactionUpdated?.();
    } catch (err) {
      console.error('Error al actualizar transacción:', err);
      setFeedback({
        type: 'error',
        message: err?.message || 'No se pudo actualizar la transacción.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-gray-900/60 p-4 sm:p-6">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{typeLabel}</h2>
            <p className="text-sm text-gray-500">
              {contact?.first_name} {contact?.last_name} · Referencia{' '}
              {transaction?.reference_number || 'sin referencia'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleUpdate}>
          <div className="space-y-5 px-6 py-6">
            {feedback && (
              <div
                className={`rounded-lg border px-4 py-3 text-sm ${
                  feedback.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-700'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {feedback.message}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wide">
                  <FileText className="h-4 w-4" />
                  Detalles
                </div>
                <p className="mt-2 text-sm text-gray-700">
                  Monto registrado:
                  <span className="font-semibold text-gray-900 block">
                    {formatCurrency(transaction?.amount)}
                  </span>
                </p>
                {transaction?.balance_after != null && (
                  <p className="mt-2 text-xs text-gray-500">
                    Saldo luego de aplicar: {formatCurrency(transaction.balance_after)}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wide">
                  <Clock className="h-4 w-4" />
                  Fechas
                </div>
                <p className="mt-2 text-sm text-gray-700">
                  Emisión:
                  <span className="block text-gray-900">{formatDate(transaction?.transaction_date)}</span>
                </p>
                {transaction?.due_date && (
                  <p className="mt-2 text-sm text-gray-700">
                    Vencimiento:
                    <span className="block text-gray-900">{formatDate(transaction.due_date)}</span>
                  </p>
                )}
                <p className="mt-2 text-xs text-gray-500">
                  Última actualización: {formatDate(transaction?.updated_at || transaction?.created_at)}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado de la transacción
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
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
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Pencil className="h-4 w-4 text-gray-400" />
                Notas internas
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Agregue comentarios internos o acuerdos con el cliente."
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              disabled={loading}
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:cursor-not-allowed disabled:bg-green-300"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionDetailsModal;
