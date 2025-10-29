import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Download, Plus, FileText, Clock, AlertCircle } from 'lucide-react';
import ContactService from '../../utils/contactService';
import { useAuth } from '../../contexts/AuthContext';
import TransactionFilters from './components/TransactionFilters';
import TransactionTable from './components/TransactionTable';
import ContactHeader from './components/ContactHeader';
import TransactionOverview from './components/TransactionOverview';
import ActivityTimeline from './components/ActivityTimeline';
import PaymentTermsCard from './components/PaymentTermsCard';
import AlertsPanel from './components/AlertsPanel';
import NewTransactionModal from './components/NewTransactionModal';
import TransactionDetailsModal from './components/TransactionDetailsModal';

const ContactKardexTransactionHistory = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const contactId = searchParams?.get('contactId');
  
  // State management
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  
  // Filter and modal states
  const [filters, setFilters] = useState({
    transaction_type: '',
    transaction_status: '',
    date_from: '',
    date_to: '',
    amount_min: '',
    amount_max: ''
  });
  const [showNewTransactionModal, setShowNewTransactionModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [dateRange, setDateRange] = useState('last_30_days');

  // Load contact data and transaction history
  useEffect(() => {
    if (contactId) {
      loadContactData();
    }
  }, [contactId, filters]);

  const loadContactData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load contact summary with metrics
      const summaryData = await ContactService?.getContactSummary(contactId);
      setSummary(summaryData);
      setContact(summaryData?.contact);

      // Load filtered transactions
      const transactionsData = await ContactService?.getContactTransactions(contactId, filters);
      const minAmount = parseFloat(filters?.amount_min);
      const maxAmount = parseFloat(filters?.amount_max);

      const filteredTransactions = transactionsData?.filter((txn) => {
        const amount = parseFloat(txn?.amount) || 0;
        if (!Number.isNaN(minAmount) && filters?.amount_min !== '' && amount < minAmount) {
          return false;
        }
        if (!Number.isNaN(maxAmount) && filters?.amount_max !== '' && amount > maxAmount) {
          return false;
        }
        return true;
      });

      setTransactions(filteredTransactions);

      // Load activities
      const activitiesData = await ContactService?.getContactActivities(contactId);
      setActivities(activitiesData);

    } catch (err) {
      console.error('Error al cargar datos del contacto:', err);
      setError(err?.message || 'No pudimos cargar los datos del contacto.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleDateRangeChange = (range) => {
    setDateRange(range);
    const now = new Date();
    const ranges = {
      'last_7_days': { days: 7 },
      'last_30_days': { days: 30 },
      'last_90_days': { days: 90 },
      'last_6_months': { days: 180 },
      'last_year': { days: 365 },
      'all_time': null
    };

    if (ranges?.[range]) {
      const fromDate = new Date(now);
      fromDate?.setDate(now?.getDate() - ranges?.[range]?.days);
      setFilters(prev => ({
        ...prev,
        date_from: fromDate?.toISOString()?.split('T')?.[0],
        date_to: now?.toISOString()?.split('T')?.[0]
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        date_from: '',
        date_to: ''
      }));
    }
  };

  const handleTransactionCreated = async () => {
    setShowNewTransactionModal(false);
    await loadContactData(); // Reload data to get updated balance
  };

  const handleTransactionClick = (transaction) => {
    setSelectedTransaction(transaction);
    setShowTransactionModal(true);
  };

  const handleExportKardex = () => {
    // Export functionality - could export to CSV or PDF
    const csvContent = [
      ['Fecha', 'Tipo', 'Referencia', 'Descripción', 'Monto', 'Saldo', 'Estado'],
      ...transactions?.map(t => [
        t?.transaction_date,
        t?.transaction_type,
        t?.reference_number || '',
        t?.description,
        t?.amount,
        t?.balance_after,
        t?.transaction_status
      ])
    ]?.map(row => row?.join(','))?.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kardex_${contact?.first_name}_${contact?.last_name}_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
    document.body?.appendChild(link);
    link?.click();
    document.body?.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-6 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded mb-6 w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-9">
                <div className="h-64 bg-gray-300 rounded-xl mb-6"></div>
                <div className="h-96 bg-gray-300 rounded-xl"></div>
              </div>
              <div className="lg:col-span-3">
                <div className="h-48 bg-gray-300 rounded-xl mb-6"></div>
                <div className="h-48 bg-gray-300 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-6 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">Error al cargar datos</h3>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-6 py-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-yellow-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-yellow-800">Contacto no encontrado</h3>
                <p className="text-yellow-600">No encontramos el contacto solicitado.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-6 py-8">
        {/* Contact Header with Key Information */}
        <ContactHeader 
          contact={contact} 
          summary={summary}
          onExport={handleExportKardex}
        />

        {/* Date Range Selector */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Período:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'last_7_days', label: 'Últimos 7 días' },
                  { key: 'last_30_days', label: 'Últimos 30 días' },
                  { key: 'last_90_days', label: 'Últimos 90 días' },
                  { key: 'last_6_months', label: 'Últimos 6 meses' },
                  { key: 'last_year', label: 'Último año' },
                  { key: 'all_time', label: 'Todo el tiempo' }
                ]?.map(range => (
                  <button
                    key={range?.key}
                    onClick={() => handleDateRangeChange(range?.key)}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                      dateRange === range?.key
                        ? 'bg-blue-100 border-blue-300 text-blue-700' :'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {range?.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Transaction Overview Metrics */}
            <TransactionOverview 
              summary={summary}
              transactions={transactions}
              dateRange={dateRange}
            />

            {/* Filters and Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Historial de Transacciones</h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowNewTransactionModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Nueva Transacción
                  </button>
                  <button
                    onClick={handleExportKardex}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Exportar
                  </button>
                </div>
              </div>

              <TransactionFilters 
                filters={filters}
                onFilterChange={handleFilterChange}
              />
            </div>

            {/* Transactions Table */}
            <TransactionTable 
              transactions={transactions}
              loading={loading}
              onTransactionClick={handleTransactionClick}
            />

            {/* Activity Timeline */}
            <ActivityTimeline 
              activities={activities}
              contact={contact}
            />
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            {/* Payment Terms & Credit Info */}
            <PaymentTermsCard contact={contact} summary={summary} />

            {/* Alerts and Notifications */}
            <AlertsPanel 
              contact={contact}
              transactions={transactions}
              summary={summary}
            />

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowNewTransactionModal(true)}
                  className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 p-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Nueva Transacción
                </button>
                <button className="w-full bg-green-50 hover:bg-green-100 text-green-700 p-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Generar Reporte
                </button>
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-orange-700 p-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Programar Seguimiento
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        {showNewTransactionModal && (
          <NewTransactionModal
            contact={contact}
            user={user}
            onClose={() => setShowNewTransactionModal(false)}
            onTransactionCreated={handleTransactionCreated}
          />
        )}

        {showTransactionModal && selectedTransaction && (
          <TransactionDetailsModal
            transaction={selectedTransaction}
            contact={contact}
            onClose={() => {
              setShowTransactionModal(false);
              setSelectedTransaction(null);
            }}
            onTransactionUpdated={loadContactData}
          />
        )}
      </div>
    </div>
  );
};

export default ContactKardexTransactionHistory;
