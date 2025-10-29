import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';


import { ChartPieIcon, ReceiptPercentIcon, CurrencyDollarIcon, ArrowTrendingUpIcon, ShieldCheckIcon, BuildingOfficeIcon, CogIcon, ClipboardDocumentListIcon, BellIcon, WrenchScrewdriverIcon, QuestionMarkCircleIcon, DocumentTextIcon, SparklesIcon, Squares2X2Icon, Cog6ToothIcon, UserIcon } from '@heroicons/react/24/outline';
import { XMarkIcon } from '@heroicons/react/24/solid';
import { useGlobalDock } from '../contexts/GlobalDockContext';

const FloatingLaunchpadBubble = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [showUserSection, setShowUserSection] = useState(false);
  const searchInputRef = useRef(null);
  const bubbleRef = useRef(null);

  // Get dock context for session management
  const { 
    sessionState, 
    userPreferences, 
    updateUserPreferences,
    closeApp, 
    openApp,
    minimizeApp,
    restoreApp
  } = useGlobalDock();

  // Hide bubble on login and main launchpad pages
  const shouldHideBubble = location?.pathname === '/login' || location?.pathname === '/main-launchpad' || location?.pathname === '/';

  // Application data (same as main launchpad)
  const applications = [
    {
      id: 'executive-overview',
      name: 'Resumen Ejecutivo',
      route: '/executive-overview',
      icon: <ChartPieIcon className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      description: 'Información estratégica y KPIs',
      category: 'core',
      priority: 1
    },
    {
      id: 'sifen-electronic-invoicing',
      name: 'Facturación Electrónica SIFEN',
      route: '/sifen-electronic-invoicing',
      icon: <ReceiptPercentIcon className="w-8 h-8" />,
      color: 'from-green-500 to-green-600',
      description: 'Gestión de facturas electrónicas',
      category: 'core',
      priority: 1
    },
    {
      id: 'financial-analytics',
      name: 'Análisis Financiero',
      route: '/financial-analytics',
      icon: <CurrencyDollarIcon className="w-8 h-8" />,
      color: 'from-yellow-500 to-yellow-600',
      description: 'Seguimiento de ingresos y finanzas',
      category: 'core',
      priority: 1
    },
    {
      id: 'compliance-monitoring',
      name: 'Monitoreo de Cumplimiento',
      route: '/compliance-monitoring',
      icon: <ShieldCheckIcon className="w-8 h-8" />,
      color: 'from-red-500 to-red-600',
      description: 'Seguimiento de cumplimiento regulatorio',
      category: 'core',
      priority: 1
    },
    {
      id: 'ai-insights',
      name: 'Insights con IA',
      route: '/ai-insights',
      icon: <SparklesIcon className="w-8 h-8" />,
      color: 'from-purple-500 to-pink-600',
      description: 'Análisis inteligente y recomendaciones IA',
      category: 'core',
      priority: 1
    },
    {
      id: 'module-performance',
      name: 'Rendimiento de Módulos',
      route: '/module-performance',
      icon: <ArrowTrendingUpIcon className="w-8 h-8" />,
      color: 'from-purple-500 to-purple-600',
      description: 'Métricas de rendimiento del sistema',
      category: 'analytics',
      priority: 2
    },
    {
      id: 'tenant-operations',
      name: 'Operaciones de Inquilinos',
      route: '/tenant-operations',
      icon: <BuildingOfficeIcon className="w-8 h-8" />,
      color: 'from-indigo-500 to-indigo-600',
      description: 'Gestión multi-inquilino',
      category: 'analytics',
      priority: 2
    },
    {
      id: 'sifen-configuration',
      name: 'Configuración SIFEN',
      route: '/sifen-configuration-management',
      icon: <CogIcon className="w-8 h-8" />,
      color: 'from-gray-500 to-gray-600',
      description: 'Gestión de configuración del sistema',
      category: 'management',
      priority: 3
    },
    {
      id: 'sifen-document-processing',
      name: 'Procesamiento de Documentos',
      route: '/sifen-document-processing',
      icon: <DocumentTextIcon className="w-8 h-8" />,
      color: 'from-teal-500 to-teal-600',
      description: 'Gestión de flujo de documentos',
      category: 'management',
      priority: 3
    },
    {
      id: 'reports',
      name: 'Reportes',
      route: '#',
      icon: <ClipboardDocumentListIcon className="w-8 h-8" />,
      color: 'from-orange-500 to-orange-600',
      description: 'Herramientas de reportes detallados',
      category: 'utility',
      priority: 4
    },
    {
      id: 'notifications',
      name: 'Notificaciones',
      route: '#',
      icon: <BellIcon className="w-8 h-8" />,
      color: 'from-pink-500 to-pink-600',
      description: 'Alertas y mensajes del sistema',
      category: 'utility',
      priority: 4
    },
    {
      id: 'settings',
      name: 'Configuración',
      route: '#',
      icon: <WrenchScrewdriverIcon className="w-8 h-8" />,
      color: 'from-slate-500 to-slate-600',
      description: 'Preferencias de la aplicación',
      category: 'utility',
      priority: 4
    },
    {
      id: 'help',
      name: 'Ayuda y Soporte',
      route: '#',
      icon: <QuestionMarkCircleIcon className="w-8 h-8" />,
      color: 'from-cyan-500 to-cyan-600',
      description: 'Documentación y soporte',
      category: 'utility',
      priority: 4
    }
  ];

  // Get opened applications from session
  const getOpenedApplications = () => {
    return applications?.filter(app => sessionState?.openedApps?.includes(app?.id));
  };

  // Get recently accessed applications
  const getRecentApplications = () => {
    return applications?.filter(app => 
      sessionState?.recentlyAccessed?.includes(app?.id) && 
      !sessionState?.openedApps?.includes(app?.id)
    );
  };

  // Handle app close
  const handleAppClose = (appId, e) => {
    e?.preventDefault();
    e?.stopPropagation();
    closeApp(appId);
    
    // If currently on the app's route, navigate to main launchpad
    const app = applications?.find(a => a?.id === appId);
    if (app && location?.pathname === app?.route) {
      navigate('/main-launchpad');
    }
  };

  // Sort applications by priority
  const organizedApps = [...applications]?.sort((a, b) => {
    if (a?.priority !== b?.priority) {
      return a?.priority - b?.priority;
    }
    return a?.name?.localeCompare(b?.name);
  });

  // Filter applications based on search term
  const filteredApps = organizedApps?.filter(app =>
    app?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    app?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  const appsPerPage = 12; // 4x3 grid for bubble view
  const totalPages = Math.ceil(organizedApps?.length / appsPerPage);

  const getCurrentPageApps = () => {
    if (searchTerm) return filteredApps?.slice(0, appsPerPage);
    const startIndex = currentPage * appsPerPage;
    return organizedApps?.slice(startIndex, startIndex + appsPerPage);
  };

  // Handle app click
  const handleAppClick = (app) => {
    if (app?.route && app?.route !== '#') {
      navigate(app?.route);
      setIsOpen(false);
    }
  };

  // Handle outside click to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bubbleRef?.current && !bubbleRef?.current?.contains(event?.target)) {
        setIsOpen(false);
        setShowSearch(false);
        setSearchTerm('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e?.target?.tagName === 'INPUT' || e?.target?.tagName === 'TEXTAREA') {
        return;
      }

      // Cmd/Ctrl + Space to toggle launchpad
      if ((e?.metaKey || e?.ctrlKey) && e?.key === ' ') {
        e?.preventDefault();
        setIsOpen(!isOpen);
        if (!isOpen) {
          setShowSearch(true);
          setSearchTerm('');
        }
      }

      // Escape to close
      if (e?.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setShowSearch(false);
        setSearchTerm('');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isOpen]);

  // Focus search input when shown
  useEffect(() => {
    if (showSearch && searchInputRef?.current) {
      searchInputRef?.current?.focus();
    }
  }, [showSearch]);

  // Don't render if on certain pages
  if (shouldHideBubble) {
    return null;
  }

  return (
    <>
      {/* Floating Bubble Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-full shadow-2xl backdrop-blur-xl border border-white/20 flex items-center justify-center group transition-all duration-300 hover:scale-110 hover:shadow-blue-500/25"
        >
          <Squares2X2Icon className="w-8 h-8 text-white group-hover:rotate-12 transition-transform duration-300" />
          {/* Pulse animation ring */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-ping opacity-20" />
          
          {/* Opened apps indicator */}
          {sessionState?.openedApps?.length > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold border-2 border-white">
              {sessionState?.openedApps?.length}
            </div>
          )}
        </button>
      )}
      {/* Expanded Launchpad Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            ref={bubbleRef}
            className="relative bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden"
            style={{
              background: `
                radial-gradient(ellipse at 20% 50%, rgba(59, 130, 246, 0.2) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 20%, rgba(168, 85, 247, 0.2) 0%, transparent 50%),
                linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.9) 100%)
              `
            }}
          >
            {/* Header with Tabs */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowUserSection(false)}
                  className={`px-4 py-2 rounded-lg text-sm font-thin transition-all duration-200 ${
                    !showUserSection 
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-400/50' : 'text-white/60 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Squares2X2Icon className="w-4 h-4 inline mr-2" />
                  Todas las Apps
                </button>
                <button
                  onClick={() => setShowUserSection(true)}
                  className={`px-4 py-2 rounded-lg text-sm font-thin transition-all duration-200 ${
                    showUserSection 
                      ? 'bg-green-500/20 text-green-300 border border-green-400/50' : 'text-white/60 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <UserIcon className="w-4 h-4 inline mr-2" />
                  Sesión del Usuario ({sessionState?.openedApps?.length || 0})
                </button>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
              >
                <XMarkIcon className="w-6 h-6 text-white/70 hover:text-white" />
              </button>
            </div>

            {/* Search Bar - Only show for main apps view */}
            {!showUserSection && (
              <div className="p-6 border-b border-white/10">
                <div className="relative">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Buscar aplicaciones..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e?.target?.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-white/40 focus:bg-white/15 transition-all duration-200"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white"
                    >
                      <XMarkIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Content Area */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {!showUserSection ? (
                // Main Applications Grid
                (<div className="grid grid-cols-4 gap-4">
                  {getCurrentPageApps()?.map((app, index) => (
                    <button
                      key={`${app?.id}-bubble-${currentPage}`}
                      onClick={() => handleAppClick(app)}
                      className="flex flex-col items-center p-3 rounded-2xl hover:bg-white/10 transition-all duration-200 group relative"
                    >
                      <div className={`
                        w-12 h-12 rounded-2xl bg-gradient-to-r ${app?.color} 
                        flex items-center justify-center mb-2 shadow-lg
                        group-hover:scale-110 transition-transform duration-200 relative
                      `}>
                        {React.cloneElement(app?.icon, { className: 'w-6 h-6 text-white' })}
                        
                        {/* Opened indicator */}
                        {sessionState?.openedApps?.includes(app?.id) && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border border-white" />
                        )}
                      </div>
                      <span className="text-xs font-thin text-white/90 text-center leading-tight">
                        {app?.name}
                      </span>
                      {sessionState?.openedApps?.includes(app?.id) && (
                        <span className="text-xs font-thin text-green-400 mt-1">Abierta</span>
                      )}
                    </button>
                  ))}
                </div>)
              ) : (
                // User Session Section
                (<div className="space-y-6">
                  {/* Opened Applications */}
                  <div>
                    <h3 className="text-lg font-thin text-white mb-4 flex items-center">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-3" />
                      Aplicaciones Abiertas ({getOpenedApplications()?.length})
                    </h3>
                    {getOpenedApplications()?.length > 0 ? (
                      <div className="grid grid-cols-3 gap-4">
                        {getOpenedApplications()?.map((app) => (
                          <div
                            key={`opened-${app?.id}`}
                            className="flex items-center p-3 rounded-xl bg-white/5 border border-green-400/30 hover:bg-white/10 transition-all duration-200"
                          >
                            <div className={`
                              w-10 h-10 rounded-xl bg-gradient-to-r ${app?.color} 
                              flex items-center justify-center mr-3 shadow-lg
                            `}>
                              {React.cloneElement(app?.icon, { className: 'w-5 h-5 text-white' })}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-thin text-white truncate">{app?.name}</div>
                              <div className="text-xs text-green-400">Ejecutándose</div>
                            </div>
                            <div className="flex space-x-1">
                              <button
                                onClick={() => handleAppClick(app)}
                                className="p-1 rounded-md bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition-colors"
                                title="Abrir"
                              >
                                <Squares2X2Icon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => {
                                  minimizeApp(app?.id);
                                  e?.stopPropagation();
                                }}
                                className="p-1 rounded-md bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 transition-colors"
                                title="Minimizar"
                              >
                                ➖
                              </button>
                              <button
                                onClick={(e) => handleAppClose(app?.id, e)}
                                className="p-1 rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors"
                                title="Cerrar"
                              >
                                <XMarkIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-white/60">
                        <Squares2X2Icon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="font-thin">No hay aplicaciones abiertas</p>
                        <p className="text-sm mt-1">Haz clic en "Todas las Apps" para abrir aplicaciones</p>
                      </div>
                    )}
                  </div>
                  {/* Recent Applications */}
                  {getRecentApplications()?.length > 0 && (
                    <div className="border-t border-white/10 pt-6">
                      <h3 className="text-lg font-thin text-white mb-4 flex items-center">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full mr-3" />
                        Aplicaciones Recientes ({getRecentApplications()?.length})
                      </h3>
                      <div className="grid grid-cols-3 gap-4">
                        {getRecentApplications()?.map((app) => (
                          <button
                            key={`recent-${app?.id}`}
                            onClick={() => handleAppClick(app)}
                            className="flex items-center p-3 rounded-xl bg-white/5 border border-yellow-400/30 hover:bg-white/10 transition-all duration-200"
                          >
                            <div className={`
                              w-10 h-10 rounded-xl bg-gradient-to-r ${app?.color} 
                              flex items-center justify-center mr-3 shadow-lg
                            `}>
                              {React.cloneElement(app?.icon, { className: 'w-5 h-5 text-white' })}
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <div className="text-sm font-thin text-white truncate">{app?.name}</div>
                              <div className="text-xs text-yellow-400">Reciente</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Session Controls */}
                  <div className="border-t border-white/10 pt-6">
                    <h3 className="text-lg font-thin text-white mb-4 flex items-center">
                      <Cog6ToothIcon className="w-5 h-5 mr-3" />
                      Controles de Sesión
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => {
                          const openedApps = [...(sessionState?.openedApps || [])];
                          openedApps?.forEach(appId => {
                            if (appId !== 'finder') closeApp(appId);
                          });
                          navigate('/main-launchpad');
                        }}
                        className="px-4 py-3 bg-red-500/20 border border-red-400/50 text-red-300 rounded-xl hover:bg-red-500/30 transition-colors font-thin"
                      >
                        🗂️ Cerrar Todas
                      </button>
                      <button
                        onClick={() => {
                          sessionState?.openedApps?.forEach(appId => {
                            if (sessionState?.windowStates?.[appId]?.isMinimized) {
                              restoreApp(appId);
                            }
                          });
                        }}
                        className="px-4 py-3 bg-blue-500/20 border border-blue-400/50 text-blue-300 rounded-xl hover:bg-blue-500/30 transition-colors font-thin"
                      >
                        📱 Restaurar Todas
                      </button>
                    </div>
                  </div>
                </div>)
              )}

              {/* Page Indicators - Only for main view */}
              {!showUserSection && !searchTerm && totalPages > 1 && (
                <div className="flex justify-center mt-6 space-x-2">
                  {Array.from({ length: totalPages })?.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentPage(index)}
                      className={`
                        w-2 h-2 rounded-full transition-all duration-200
                        ${index === currentPage 
                          ? 'bg-white shadow-lg' 
                          : 'bg-white/40 hover:bg-white/60'
                        }
                      `}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer with keyboard shortcut hint */}
            <div className="px-6 py-4 border-t border-white/10">
              <p className="text-xs font-thin text-white/50 text-center">
                {showUserSection 
                  ? 'Gestiona las aplicaciones abiertas • Mantén control de tu sesión de trabajo' :'Cmd + Espacio para abrir • Esc para cerrar'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingLaunchpadBubble;