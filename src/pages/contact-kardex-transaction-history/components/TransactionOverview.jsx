import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, FileText, Clock, CheckCircle } from 'lucide-react';

const TransactionOverview = ({ summary, transactions, dateRange }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0
    })?.format(amount || 0);
  };

  const calculateMetrics = () => {
    if (!transactions || transactions?.length === 0) {
      return {
        totalTransactions: 0,
        outstandingBalance: 0,
        paymentHistory: 0,
        averageTransaction: 0,
        lastActivity: null,
        relationshipScore: summary?.metrics?.relationshipScore || 0
      };
    }

    const invoices = transactions?.filter(t => t?.transaction_type === 'invoice');
    const payments = transactions?.filter(t => t?.transaction_type === 'payment');
    const pending = transactions?.filter(t => t?.transaction_status === 'pending' && t?.transaction_type === 'invoice');
    
    const totalAmount = transactions?.reduce((sum, t) => {
      if (t?.transaction_type === 'invoice' || t?.transaction_type === 'debit_note') {
        return sum + (parseFloat(t?.amount) || 0);
      }
      return sum;
    }, 0);
    
    const outstandingAmount = pending?.reduce((sum, t) => sum + (parseFloat(t?.amount) || 0), 0);
    const paidAmount = payments?.reduce((sum, t) => sum + (parseFloat(t?.amount) || 0), 0);
    
    return {
      totalTransactions: transactions?.length,
      outstandingBalance: outstandingAmount,
      paymentHistory: paidAmount,
      averageTransaction:
        invoices?.length > 0
          ? totalAmount / invoices.length
          : transactions?.length > 0
            ? totalAmount / transactions.length
            : 0,
      lastActivity: transactions?.[0]?.transaction_date,
      relationshipScore: summary?.metrics?.relationshipScore || 0
    };
  };

  const metrics = calculateMetrics();

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score) => {
    return score >= 50 ? TrendingUp : TrendingDown;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString)?.toLocaleDateString('es-PY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPeriodLabel = (period) => {
    const labels = {
      'last_7_days': 'últimos 7 días',
      'last_30_days': 'últimos 30 días',
      'last_90_days': 'últimos 90 días',
      'last_6_months': 'últimos 6 meses',
      'last_year': 'último año',
      'all_time': 'todo el período'
    };
    return labels?.[period] || 'período seleccionado';
  };

  const ScoreIcon = getScoreIcon(metrics?.relationshipScore);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Resumen de Transacciones</h2>
        <span className="text-sm text-gray-500">
          Período: {getPeriodLabel(dateRange)}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Transactions */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700">Total Transacciones</p>
              <p className="text-2xl font-bold text-blue-900">{metrics?.totalTransactions}</p>
            </div>
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
          <div className="mt-2">
            <div className="flex items-center text-xs text-blue-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              En {getPeriodLabel(dateRange)}
            </div>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="bg-gradient-to-r from-red-50 to-red-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-700">Saldo Pendiente</p>
              <p className="text-xl font-bold text-red-900">
                {formatCurrency(metrics?.outstandingBalance)}
              </p>
            </div>
            <Clock className="h-8 w-8 text-red-600" />
          </div>
          <div className="mt-2">
            <div className="text-xs text-red-600">
              {metrics?.outstandingBalance > 0 ? 'Requiere seguimiento' : 'Al día'}
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">Total Pagado</p>
              <p className="text-xl font-bold text-green-900">
                {formatCurrency(metrics?.paymentHistory)}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <div className="mt-2">
            <div className="text-xs text-green-600">
              Pagos completados
            </div>
          </div>
        </div>

        {/* Average Transaction */}
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700">Promedio</p>
              <p className="text-xl font-bold text-purple-900">
                {formatCurrency(metrics?.averageTransaction)}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-600" />
          </div>
          <div className="mt-2">
            <div className="text-xs text-purple-600">
              Por transacción
            </div>
          </div>
        </div>

        {/* Last Activity */}
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-700">Última Actividad</p>
              <p className="text-sm font-bold text-orange-900">
                {formatDate(metrics?.lastActivity)}
              </p>
            </div>
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
          <div className="mt-2">
            <div className="text-xs text-orange-600">
              Última transacción
            </div>
          </div>
        </div>

        {/* Relationship Score */}
        <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-indigo-700">Score Relación</p>
              <p className={`text-2xl font-bold ${getScoreColor(metrics?.relationshipScore)}`}>
                {metrics?.relationshipScore}%
              </p>
            </div>
            <ScoreIcon className={`h-8 w-8 ${getScoreColor(metrics?.relationshipScore)}`} />
          </div>
          <div className="mt-2">
            <div className={`text-xs ${getScoreColor(metrics?.relationshipScore)}`}>
              {metrics?.relationshipScore >= 80 ? 'Excelente' :
               metrics?.relationshipScore >= 60 ? 'Buena' :
               metrics?.relationshipScore >= 40 ? 'Regular' : 'Requiere atención'}
            </div>
          </div>
        </div>
      </div>
      {/* Trend Indicators */}
      {transactions && transactions?.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-lg font-semibold text-blue-700">
                {transactions?.filter(t => t?.transaction_type === 'invoice')?.length}
              </div>
              <div className="text-sm text-blue-600">Facturas Emitidas</div>
            </div>
            
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-lg font-semibold text-green-700">
                {transactions?.filter(t => t?.transaction_type === 'payment' && t?.transaction_status === 'completed')?.length}
              </div>
              <div className="text-sm text-green-600">Pagos Recibidos</div>
            </div>
            
            <div className="p-3 bg-yellow-50 rounded-lg">
              <div className="text-lg font-semibold text-yellow-700">
                {transactions?.filter(t => t?.transaction_status === 'pending')?.length}
              </div>
              <div className="text-sm text-yellow-600">Transacciones Pendientes</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionOverview;
