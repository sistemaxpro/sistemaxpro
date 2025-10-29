import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import contactService from '../../services/contactService';
import ContactHeader from './components/ContactHeader';
import ContactInformation from './components/ContactInformation';
import ContactKardex from './components/ContactKardex';
import ContactRelationships from './components/ContactRelationships';
import InteractionForm from './components/InteractionForm';
import { Helmet } from 'react-helmet';
import { 
  ArrowLeftIcon,
  PencilIcon,
  PlusIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import Icon from '../../components/AppIcon';


const ContactProfileDetails = () => {
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const contactId = searchParams?.get('id');
  
  const [contact, setContact] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [contactStats, setContactStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  const [activeTab, setActiveTab] = useState('kardex');

  // Load contact data
  useEffect(() => {
    if (!authLoading && user && contactId) {
      loadContactData();
    }
  }, [user, authLoading, contactId]);

  const loadContactData = async () => {
    try {
      setLoading(true);
      
      // Load contact details
      const { data: contactData, error: contactError } = await contactService?.getContactById(contactId);
      if (contactError) {
        setError('Error al cargar contacto: ' + contactError?.message);
        return;
      }

      setContact(contactData);

      // Load interactions
      const { data: interactionsData, error: interactionsError } = await contactService?.getContactInteractions(contactId);
      if (interactionsError) {
        console.warn('Error loading interactions:', interactionsError);
        setInteractions([]);
      } else {
        setInteractions(interactionsData || []);
      }

      // Load contact stats
      const { data: statsData, error: statsError } = await contactService?.getContactStats(contactId);
      if (statsError) {
        console.warn('Error loading stats:', statsError);
        setContactStats(null);
      } else {
        setContactStats(statsData);
      }

      setError(null);
    } catch (err) {
      setError('Error inesperado al cargar datos del contacto');
      console.error('Load contact error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddInteraction = async (interactionData) => {
    try {
      const { data, error } = await contactService?.createInteraction({
        ...interactionData,
        contact_id: contactId,
        user_id: user?.id
      });

      if (error) {
        setError('Error al crear interacción: ' + error?.message);
        return false;
      }

      // Add new interaction to the list
      setInteractions(prev => [data, ...(prev || [])]);
      setShowInteractionForm(false);
      
      // Reload contact data to update last interaction date
      await loadContactData();
      return true;
    } catch (err) {
      setError('Error inesperado al crear interacción');
      return false;
    }
  };

  const handleUpdateContact = async (updates) => {
    try {
      const { data, error } = await contactService?.updateContact(contactId, updates);
      
      if (error) {
        setError('Error al actualizar contacto: ' + error?.message);
        return false;
      }

      setContact(data);
      return true;
    } catch (err) {
      setError('Error inesperado al actualizar contacto');
      return false;
    }
  };

  const goBack = () => {
    window.history?.back();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso Requerido</h2>
          <p className="text-gray-600">Debe iniciar sesión para acceder a los detalles del contacto.</p>
        </div>
      </div>
    );
  }

  if (!contactId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Contacto No Encontrado</h2>
          <p className="text-gray-600">No se especificó un ID de contacto válido.</p>
          <button
            onClick={goBack}
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Volver
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="space-y-3">
                    {[...Array(5)]?.map((_, i) => (
                      <div key={i} className="h-4 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                  <div className="space-y-3">
                    {[...Array(3)]?.map((_, i) => (
                      <div key={i} className="h-4 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-6">
            <h3 className="text-lg font-medium text-red-800 mb-2">Error</h3>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="flex space-x-3">
              <button
                onClick={loadContactData}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
              >
                Reintentar
              </button>
              <button
                onClick={goBack}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Contacto No Encontrado</h2>
            <p className="text-gray-600 mb-6">El contacto que buscas no existe o no tienes permisos para verlo.</p>
            <button
              onClick={goBack}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'kardex', name: 'Kardex de Interacciones', icon: ChartBarIcon },
    { id: 'info', name: 'Información', icon: PencilIcon },
    { id: 'relationships', name: 'Relaciones', icon: null }
  ];

  return (
    <>
      <Helmet>
        <title>{contact?.full_name} - Perfil de Contacto | SaaS Analytics Hub</title>
        <meta name="description" content={`Perfil completo y kardex de interacciones de ${contact?.full_name}`} />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        {/* Header Navigation */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={goBack}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Volver
              </button>

              <button
                onClick={() => setShowInteractionForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Nueva Interacción
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Contact Header */}
          <ContactHeader 
            contact={contact} 
            stats={contactStats}
            onUpdate={handleUpdateContact}
          />

          {/* Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {tabs?.map((tab) => {
                  const Icon = tab?.icon;
                  return (
                    <button
                      key={tab?.id}
                      onClick={() => setActiveTab(tab?.id)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab?.id
                          ? 'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center">
                        {Icon && <Icon className="h-4 w-4 mr-2" />}
                        {tab?.name}
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {activeTab === 'kardex' && (
              <div className="lg:col-span-3">
                <ContactKardex 
                  interactions={interactions}
                  contactId={contactId}
                  onInteractionUpdate={loadContactData}
                />
              </div>
            )}

            {activeTab === 'info' && (
              <>
                <div className="lg:col-span-2">
                  <ContactInformation 
                    contact={contact}
                    onUpdate={handleUpdateContact}
                  />
                </div>
                <div>
                  <ContactRelationships 
                    contact={contact}
                    onUpdate={loadContactData}
                  />
                </div>
              </>
            )}

            {activeTab === 'relationships' && (
              <div className="lg:col-span-3">
                <ContactRelationships 
                  contact={contact}
                  onUpdate={loadContactData}
                  expanded={true}
                />
              </div>
            )}
          </div>
        </div>

        {/* Interaction Form Modal */}
        {showInteractionForm && (
          <InteractionForm
            contactId={contactId}
            contactName={contact?.full_name}
            onSave={handleAddInteraction}
            onCancel={() => setShowInteractionForm(false)}
          />
        )}
      </div>
    </>
  );
};

export default ContactProfileDetails;