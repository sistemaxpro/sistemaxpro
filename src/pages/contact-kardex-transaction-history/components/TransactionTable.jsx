import React from 'react';
import { Eye, FileText, Clock, CheckCircle, AlertCircle, XCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const TransactionTable = ({ transactions, loading, onTransactionClick }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0
    })?.format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString)?.toLocaleDateString('es-PY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTransactionTypeConfig = (type) => {
    const configs = {
      invoice: { 
        label: 'Factura', 
        color: 'text-blue-700', 
        bg: 'bg-blue-50',
        icon: FileText,
        arrow: ArrowUpRight
      },
      payment: { 
        label: 'Pago', 
        color: 'text-green-700', 
        bg: 'bg-green-50',
        icon: CheckCircle,
        arrow: ArrowDownLeft
      },
      purchase: { 
        label: 'Compra', 
        color: 'text-purple-700', 
        bg: 'bg-purple-50',
        icon: FileText,
        arrow: ArrowDownLeft
      },
      credit_note: { 
        label: 'Nota Crédito', 
        color: 'text-orange-700', 
        bg: 'bg-orange-50',
        icon: FileText,
        arrow: ArrowDownLeft
      },
      debit_note: { 
        label: 'Nota Débito', 
        color: 'text-red-700', 
        bg: 'bg-red-50',
        icon: FileText,
        arrow: ArrowUpRight
      },
      activity: { 
        label: 'Actividad', 
        color: 'text-gray-700', 
        bg: 'bg-gray-50',
        icon: Clock,
        arrow: null
      }
    };
    return configs?.[type] || configs?.activity;
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { 
        label: 'Pendiente', 
        color: 'text-yellow-700', 
        bg: 'bg-yellow-100',
        icon: Clock
      },
      completed: { 
        label: 'Completado', 
        color: 'text-green-700', 
        bg: 'bg-green-100',
        icon: CheckCircle
      },
      cancelled: { 
        label: 'Cancelado', 
        color: 'text-red-700', 
        bg: 'bg-red-100',
        icon: XCircle
      },
      overdue: { 
        label: 'Vencido', 
        color: 'text-red-700', 
        bg: 'bg-red-100',
        icon: AlertCircle
      },
      partial: { 
        label: 'Parcial', 
        color: 'text-orange-700', 
        bg: 'bg-orange-100',
        icon: Clock
      }
    };
    return configs?.[status] || configs?.pending;
  };

  const isOverdue = (transaction) => {
    if (transaction?.transaction_status !== 'pending' || !transaction?.due_date) return false;
    return new Date(transaction.due_date) < new Date();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 rounded mb-4 w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)]?.map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!transactions || transactions?.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de Transacciones</h3>
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No hay transacciones registradas</p>
          <p className="text-sm text-gray-400 mt-2">
            Las transacciones aparecerán aquí cuando se registren
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Historial de Transacciones</h3>
        <p className="text-sm text-gray-500 mt-1">
          {transactions?.length} transacciones encontradas
        </p>
      </div>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Referencia
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Monto
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Saldo
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions?.map((transaction, index) => {
              const typeConfig = getTransactionTypeConfig(transaction?.transaction_type);
              const statusConfig = getStatusConfig(transaction?.transaction_status);
              const TypeIcon = typeConfig?.icon;
              const StatusIcon = statusConfig?.icon;
              const ArrowIcon = typeConfig?.arrow;
              const overdueStatus = isOverdue(transaction);

              return (
                <tr 
                  key={transaction?.id}
                  className={`hover:bg-gray-50 transition-colors ${overdueStatus ? 'bg-red-50' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatDate(transaction?.transaction_date)}
                    </div>
                    {transaction?.due_date && (
                      <div className={`text-xs ${overdueStatus ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        Vence: {formatDate(transaction?.due_date)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${typeConfig?.color} ${typeConfig?.bg}`}>
                      <TypeIcon className="h-3 w-3" />
                      {typeConfig?.label}
                      {ArrowIcon && <ArrowIcon className="h-3 w-3" />}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {transaction?.reference_number || '-'}
                    </div>
                    {transaction?.invoice_number && (
                      <div className="text-xs text-gray-500">
                        {transaction?.invoice_number}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate" title={transaction?.description}>
                      {transaction?.description}
                    </div>
                    {transaction?.notes && (
                      <div className="text-xs text-gray-500 max-w-xs truncate" title={transaction?.notes}>
                        {transaction?.notes}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className={`text-sm font-medium ${
                      transaction?.transaction_type === 'payment' || transaction?.transaction_type === 'credit_note' ?'text-green-700' :'text-gray-900'
                    }`}>
                      {transaction?.transaction_type === 'payment' || transaction?.transaction_type === 'credit_note' ? '-' : ''}
                      {formatCurrency(transaction?.amount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(transaction?.balance_after)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      overdueStatus ? 'bg-red-100 text-red-700' : `${statusConfig?.color} ${statusConfig?.bg}`
                    }`}>
                      <StatusIcon className="h-3 w-3" />
                      {overdueStatus ? 'Vencido' : statusConfig?.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => onTransactionClick?.(transaction)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                      title="Ver detalles"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Mobile Cards */}
      <div className="md:hidden">
        {transactions?.map((transaction) => {
          const typeConfig = getTransactionTypeConfig(transaction?.transaction_type);
          const statusConfig = getStatusConfig(transaction?.transaction_status);
          const TypeIcon = typeConfig?.icon;
          const StatusIcon = statusConfig?.icon;
          const overdueStatus = isOverdue(transaction);

          return (
            <div 
              key={transaction?.id}
              className={`p-4 border-b border-gray-200 ${overdueStatus ? 'bg-red-50' : ''}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${typeConfig?.color} ${typeConfig?.bg}`}>
                  <TypeIcon className="h-3 w-3" />
                  {typeConfig?.label}
                </div>
                
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                  overdueStatus ? 'bg-red-100 text-red-700' : `${statusConfig?.color} ${statusConfig?.bg}`
                }`}>
                  <StatusIcon className="h-3 w-3" />
                  {overdueStatus ? 'Vencido' : statusConfig?.label}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Fecha:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatDate(transaction?.transaction_date)}
                  </span>
                </div>
                
                {transaction?.reference_number && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Referencia:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {transaction?.reference_number}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Monto:</span>
                  <span className={`text-sm font-medium ${
                    transaction?.transaction_type === 'payment' || transaction?.transaction_type === 'credit_note' ?'text-green-700' :'text-gray-900'
                  }`}>
                    {transaction?.transaction_type === 'payment' || transaction?.transaction_type === 'credit_note' ? '-' : ''}
                    {formatCurrency(transaction?.amount)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Saldo:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(transaction?.balance_after)}
                  </span>
                </div>
                
                <div className="pt-2">
                  <p className="text-sm text-gray-700 mb-2">{transaction?.description}</p>
                  <button
                    onClick={() => onTransactionClick?.(transaction)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                  >
                    Ver detalles →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TransactionTable;