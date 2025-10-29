import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGlobalDock } from '../contexts/GlobalDockContext';
import {
  RocketLaunchIcon,
  ChartPieIcon,
  ReceiptPercentIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ShieldCheckIcon,
  BuildingOfficeIcon,
  SparklesIcon,
  DocumentTextIcon,
  CogIcon,
  ArrowRightOnRectangleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const GlobalDock = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldHideDock = location?.pathname === '/login' || location?.pathname === '/';
  
  const { 
    dockConfig, 
    updateDockConfig, 
    activeRoute, 
    sessionState, 
    userPreferences, 
    updateUserPreferences,
    openApp,
    closeApp,
    minimizeApp,
    restoreApp,
    resetSession,
    exportSessionData,
    importSessionData
  } = useGlobalDock();
  
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [showConfigMenu, setShowConfigMenu] = useState(false);
  const [showSessionMenu, setShowSessionMenu] = useState(false);
  const [showAppContextMenu, setShowAppContextMenu] = useState(false);
  const [contextMenuApp, setContextMenuApp] = useState(null);
  const configMenuRef = useRef(null);
  const sessionMenuRef = useRef(null);
  const appContextMenuRef = useRef(null);

  const dockApps = [
    {
      id: 'finder',
      name: 'Plataforma Principal',
      icon: <RocketLaunchIcon className="w-6 h-6" />,
      color: 'from-blue-500 to-purple-600',
      route: '/main-launchpad',
      isFixed: true // Always show
    },
    {
      id: 'ai-insights',
      name: 'Insights con IA',
      icon: <SparklesIcon className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-600',
      route: '/ai-insights'
    },
    {
      id: 'executive',
      name: 'Resumen Ejecutivo',
      icon: <ChartPieIcon className="w-6 h-6" />,
      color: 'from-blue-500 to-blue-600',
      route: '/executive-overview'
    },
    {
      id: 'sifen',
      name: 'Facturación SIFEN',
      icon: <ReceiptPercentIcon className="w-6 h-6" />,
      color: 'from-green-500 to-green-600',
      route: '/sifen-electronic-invoicing'
    },
    {
      id: 'financial',
      name: 'Análisis Financiero',
      icon: <CurrencyDollarIcon className="w-6 h-6" />,
      color: 'from-yellow-500 to-yellow-600',
      route: '/financial-analytics'
    },
    {
      id: 'performance',
      name: 'Rendimiento de Módulos',
      icon: <ArrowTrendingUpIcon className="w-6 h-6" />,
      color: 'from-purple-500 to-purple-600',
      route: '/module-performance'
    },
    {
      id: 'compliance',
      name: 'Monitoreo de Cumplimiento',
      icon: <ShieldCheckIcon className="w-6 h-6" />,
      color: 'from-red-500 to-red-600',
      route: '/compliance-monitoring'
    },
    {
      id: 'tenant',
      name: 'Operaciones de Inquilinos',
      icon: <BuildingOfficeIcon className="w-6 h-6" />,
      color: 'from-indigo-500 to-indigo-600',
      route: '/tenant-operations'
    },
    {
      id: 'sifen-processing',
      name: 'Procesamiento SIFEN',
      icon: <DocumentTextIcon className="w-6 h-6" />,
      color: 'from-teal-500 to-teal-600',
      route: '/sifen-document-processing'
    },
    {
      id: 'sifen-orchestrator',
      name: 'Orquestador IA SIFEN',
      icon: <SparklesIcon className="w-6 h-6" />,
      color: 'from-fuchsia-500 to-rose-500',
      route: '/sifen-agent-orchestrator'
    },
    {
      id: 'saas-configuration',
      name: 'Config. SaaS',
      icon: <CogIcon className="w-6 h-6" />,
      color: 'from-slate-500 to-slate-600',
      route: '/saa-s-platform-configuration'
    },
    {
      id: 'settings',
      name: 'Configuración SIFEN',
      icon: <CogIcon className="w-6 h-6" />,
      color: 'from-gray-500 to-gray-600',
      route: '/sifen-configuration-management'
    },
    {
      id: 'exit',
      name: 'Salir',
      icon: <ArrowRightOnRectangleIcon className="w-6 h-6" />,
      color: 'from-red-500 to-red-700',
      isExit: true,
      isFixed: true, // Always show
      route: '#'
    }
  ];

  // New filtering logic: Show only Plataforma Principal, opened apps, and Salir
  const getFilteredDockApps = () => {
    const fixedApps = dockApps?.filter(app => app?.isFixed);
    const openedApps = dockApps?.filter(app => 
      !app?.isFixed && 
      !app?.isExit && 
      (isAppOpen(app?.id) || isActiveRoute(app?.route))
    );

    // Build dock order: Plataforma Principal -> Opened Apps -> Salir
    const orderedApps = [];
    
    // Add Plataforma Principal first
    const finderApp = fixedApps?.find(app => app?.id === 'finder');
    if (finderApp) {
      orderedApps?.push(finderApp);
    }
    
    // Add opened apps in the middle (sorted by recently accessed)
    const sortedOpenedApps = openedApps?.sort((a, b) => {
      const aRecentIndex = sessionState?.recentlyAccessed?.indexOf(a?.id) ?? -1;
      const bRecentIndex = sessionState?.recentlyAccessed?.indexOf(b?.id) ?? -1;
      
      // More recently accessed apps appear first
      if (aRecentIndex !== -1 && bRecentIndex !== -1) {
        return bRecentIndex - aRecentIndex; // Reverse order for most recent first
      }
      if (aRecentIndex !== -1) return -1;
      if (bRecentIndex !== -1) return 1;
      return a?.name?.localeCompare(b?.name);
    });
    
    orderedApps?.push(...sortedOpenedApps);
    
    // Add Salir at the end
    const exitApp = fixedApps?.find(app => app?.isExit);
    if (exitApp) {
      orderedApps?.push(exitApp);
    }
    
    return orderedApps;
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (configMenuRef?.current && !configMenuRef?.current?.contains(event?.target)) {
        setShowConfigMenu(false);
      }
      if (sessionMenuRef?.current && !sessionMenuRef?.current?.contains(event?.target)) {
        setShowSessionMenu(false);
      }
      if (appContextMenuRef?.current && !appContextMenuRef?.current?.contains(event?.target)) {
        setShowAppContextMenu(false);
        setContextMenuApp(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (shouldHideDock) {
    return null;
  }

  const handleDockItemClick = (app, event) => {
    // Handle exit functionality
    if (app?.isExit) {
      handleExitClick();
      return;
    }

    // Handle double-click preference
    if (userPreferences?.doubleClickToOpen && event?.detail !== 2) {
      return;
    }

    if (app?.route && app?.route !== '#') {
      // Track app opening in session
      openApp(app?.id);
      navigate(app?.route);
    }
  };

  const handleDockItemRightClick = (app, e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (app?.id === 'finder') {
      setShowConfigMenu(!showConfigMenu);
    } else if (!app?.isExit) {
      // Show context menu for regular apps
      setContextMenuApp(app);
      setShowAppContextMenu(true);
    }
  };

  const handleCloseApp = (appId, e) => {
    e?.preventDefault();
    e?.stopPropagation();
    closeApp(appId);
    
    // If currently on the app's route, navigate to main launchpad
    if (isAppOpen(appId) && isActiveRoute(getAppRoute(appId))) {
      navigate('/main-launchpad');
    }
  };

  const getAppRoute = (appId) => {
    const app = dockApps?.find(a => a?.id === appId);
    return app?.route || '#';
  };

  const closeAllOpenedApps = () => {
    const openedApps = [...(sessionState?.openedApps || [])];
    openedApps?.forEach(appId => {
      if (appId !== 'finder') { // Don't close finder
        closeApp(appId);
      }
    });
    
    // Navigate to main launchpad
    navigate('/main-launchpad');
    setShowConfigMenu(false);
  };

  // Add exit functionality
  const handleExitClick = () => {
    if (window.confirm('¿Está seguro de que desea salir de la aplicación?')) {
      // Clear session data
      resetSession();
      
      // Navigate to login or close application
      navigate('/login');
      
      // If running in Electron or PWA, try to close the window
      if (window.electronAPI) {
        window.electronAPI?.closeApp();
      } else if (window.location?.href?.includes('localhost') || window.location?.protocol === 'file:') {
        window.close();
      }
    }
  };

  const updateConfig = (key, value) => {
    updateDockConfig(prev => ({ ...prev, [key]: value }));
  };

  const getDockItemScale = (index) => {
    if (hoveredIndex === null) return 1;
    
    const distance = Math.abs(index - hoveredIndex);
    if (distance === 0) return 1.5;
    if (distance === 1) return 1.2;
    if (distance === 2) return 1.1;
    return 1;
  };

  const isActiveRoute = (route) => {
    return activeRoute === route || (route === '/main-launchpad' && activeRoute === '/');
  };

  const isAppOpen = (appId) => {
    return sessionState?.openedApps?.includes(appId);
  };

  const isAppMinimized = (appId) => {
    return sessionState?.windowStates?.[appId]?.isMinimized;
  };

  const isRecentlyAccessed = (appId) => {
    return sessionState?.recentlyAccessed?.includes(appId);
  };

  // Session management functions
  const handleExportSession = () => {
    try {
      const sessionData = exportSessionData();
      const dataStr = JSON.stringify(sessionData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(dataBlob);
      link.download = `dock-session-${new Date()?.toISOString()?.split('T')?.[0]}.json`;
      link?.click();
      
      URL.revokeObjectURL(link?.href);
    } catch (error) {
      console.warn('Failed to export session:', error);
    }
  };

  const handleImportSession = (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const sessionData = JSON.parse(e?.target?.result);
        if (importSessionData(sessionData)) {
          alert('¡Sesión importada exitosamente!');
        } else {
          alert('Error al importar datos de sesión.');
        }
      } catch (error) {
        console.warn('Failed to parse session file:', error);
        alert('Formato de archivo de sesión inválido.');
      }
    };
    reader?.readAsText(file);
  };

  const getDockPositionClasses = () => {
    const { position } = dockConfig || {};
    const baseClasses = "fixed z-50 transition-all duration-300";
    
    const positionClasses = {
      bottom: "bottom-6 left-1/2 transform -translate-x-1/2",
      top: "top-6 left-1/2 transform -translate-x-1/2", 
      left: "left-6 top-1/2 transform -translate-y-1/2",
      right: "right-6 top-1/2 transform -translate-y-1/2"
    };

    const visibilityClass = dockConfig?.isVisible ? "opacity-100 translate-y-0" : 
      position === 'bottom' ? "opacity-0 translate-y-full" :
      position === 'top' ? "opacity-0 -translate-y-full" :
      position === 'left' ? "opacity-0 -translate-x-full": "opacity-0 translate-x-full";

    return `${baseClasses} ${positionClasses?.[position] || positionClasses?.bottom} ${visibilityClass}`;
  };

  const getDockContainerClasses = () => {
    const { position } = dockConfig || {};
    const isVertical = position === 'left' || position === 'right';
    
    return `backdrop-blur-2xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-2 ${
      isVertical ? 'flex-col' : ''
    }`;
  };

  const getDockItemsClasses = () => {
    const { position } = dockConfig || {};
    const isVertical = position === 'left' || position === 'right';
    
    return `flex items-end ${isVertical ? 'flex-col space-y-1' : 'space-x-1'}`;
  };

  return (
    <div className={getDockPositionClasses()}>
      {/* Dock Container */}
      <div className={getDockContainerClasses()}>
        <div className={getDockItemsClasses()}>
          {getFilteredDockApps()?.map((app, index) => (
            <div
              key={app?.id}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={(e) => handleDockItemClick(app, e)}
              onContextMenu={(e) => handleDockItemRightClick(app, e)}
            >
              {/* Dock Icon */}
              <div
                className={`
                  relative flex items-center justify-center
                  rounded-2xl transition-all duration-300 ease-out
                  ${app?.isExit ? 'hover:bg-red-500/20 border border-red-500/30' : 'hover:bg-white/10'}
                  ${isActiveRoute(app?.route) ? 'ring-2 ring-white/30' : ''}
                  ${isAppOpen(app?.id) ? 'ring-2 ring-blue-400/50' : ''}
                  ${isAppMinimized(app?.id) ? 'opacity-60' : ''}
                `}
                style={{
                  width: `${48 * getDockItemScale(index)}px`,
                  height: `${48 * getDockItemScale(index)}px`,
                  transform: (() => {
                    const scale = getDockItemScale(index);
                    const { position } = dockConfig || {};
                    const isVertical = position === 'left' || position === 'right';
                    
                    if (!isVertical) {
                      return `translateY(${scale === 1.5 ? '-8px' : scale === 1.2 ? '-4px' : scale === 1.1 ? '-2px' : '0px'})`;
                    } else {
                      const direction = position === 'left' ? -1 : 1;
                      return `translateX(${direction * (scale === 1.5 ? 8 : scale === 1.2 ? 4 : scale === 1.1 ? 2 : 0)}px)`;
                    }
                  })()
                }}
              >
                {/* Gradient Icon Container - matching launchpad style */}
                <div 
                  className={`
                    w-full h-full rounded-2xl bg-gradient-to-r ${app?.color} 
                    flex items-center justify-center shadow-lg
                    transition-all duration-200
                    ${hoveredIndex === index ? 'scale-110' : 'scale-100'}
                  `}
                >
                  <div 
                    className={`select-none transition-all duration-300 text-white`}
                    style={{ 
                      filter: `drop-shadow(0 2px 4px rgba(0,0,0,0.3))`
                    }}
                  >
                    {app?.icon}
                  </div>
                </div>

                {/* Close button for opened apps (only for non-fixed apps) */}
                {isAppOpen(app?.id) && !app?.isExit && !app?.isFixed && hoveredIndex === index && (
                  <button
                    onClick={(e) => handleCloseApp(app?.id, e)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-200 z-10 border border-white/20"
                  >
                    <XMarkIcon className="w-3 h-3 text-white" />
                  </button>
                )}

                {/* Enhanced red glow effect for exit button */}
                {app?.isExit && hoveredIndex === index && (
                  <div 
                    className="absolute inset-0 rounded-2xl bg-gradient-to-t from-red-500/40 via-red-400/30 to-transparent opacity-100 transition-all duration-300 blur-sm -z-10"
                    style={{
                      boxShadow: '0 0 25px rgba(239, 68, 68, 0.8), 0 0 50px rgba(220, 38, 38, 0.6)'
                    }}
                  />
                )}

                {/* App state indicators */}
                {isActiveRoute(app?.route) && (
                  <div className={`
                    absolute w-1 h-1 bg-white rounded-full
                    ${dockConfig?.position === 'top' ? '-top-1 left-1/2 transform -translate-x-1/2' :
                      dockConfig?.position === 'left' ? '-left-1 top-1/2 transform -translate-y-1/2' :
                      dockConfig?.position === 'right' ? '-right-1 top-1/2 transform -translate-y-1/2' :
                      '-bottom-1 left-1/2 transform -translate-x-1/2'}
                  `} />
                )}

                {/* Recently accessed indicator */}
                {isRecentlyAccessed(app?.id) && !isActiveRoute(app?.route) && (
                  <div className={`
                    absolute w-1 h-1 bg-yellow-400 rounded-full
                    ${dockConfig?.position === 'top' ? '-top-1 right-2' :
                      dockConfig?.position === 'left' ? '-left-1 bottom-2' :
                      dockConfig?.position === 'right'? '-right-1 bottom-2' : '-bottom-1 right-2'}
                  `} />
                )}

                {/* Enhanced Glow effect on hover with spotlight */}
                <div 
                  className={`
                    absolute inset-0 rounded-2xl
                    bg-gradient-to-t from-blue-400/30 via-purple-400/20 to-transparent
                    opacity-0 transition-all duration-300
                    ${hoveredIndex === index ? 'opacity-100' : 'opacity-0'}
                    blur-sm -z-10
                  `}
                  style={{
                    boxShadow: hoveredIndex === index ? 
                      '0 0 30px rgba(59, 130, 246, 0.6), 0 0 60px rgba(168, 85, 247, 0.4)' : 
                      'none'
                  }}
                />

                {/* Spotlight effect */}
                {hoveredIndex === index && (
                  <div 
                    className="absolute inset-0 rounded-2xl -z-20"
                    style={{
                      background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
                      filter: 'blur(8px)',
                      transform: 'scale(1.5)'
                    }}
                  />
                )}
              </div>

              {/* Enhanced Tooltip with session info */}
              <div className={`
                absolute ${
                  dockConfig?.position === 'top' ? 'top-full mt-2' :
                  dockConfig?.position === 'left' ? 'left-full ml-2 top-1/2 transform -translate-y-1/2' :
                  dockConfig?.position === 'right' ? 'right-full mr-2 top-1/2 transform -translate-y-1/2' :
                  'bottom-full mb-2'
                } left-1/2 transform -translate-x-1/2
                px-3 py-2 backdrop-blur-xl ${app?.isExit ? 'bg-red-900/70 border-red-500/30' : 'bg-black/70'} text-white text-xs
                rounded-xl border ${app?.isExit ? 'border-red-500/30' : 'border-white/30'} whitespace-nowrap
                transition-all duration-200 shadow-lg
                ${hoveredIndex === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}
              `}>
                <div className={`font-thin ${app?.isExit ? 'text-red-300' : ''}`}>{app?.name}</div>
                <div className={`text-xs ${app?.isExit ? 'text-red-400/80' : 'text-white/60'}`}>
                  {app?.isExit ? 'Cerrar aplicación': app?.isFixed ? (isActiveRoute(app?.route) ?'Activo' : 'Principal') :
                   isActiveRoute(app?.route) ? 'Activo': isAppOpen(app?.id) ?'Ejecutándose • Clic derecho para cerrar': 'Disponible'}
                  {userPreferences?.doubleClickToOpen && !app?.isExit && ' • Doble clic para abrir'}
                </div>
                {/* Tooltip arrow */}
                <div className={`
                  absolute w-2 h-2 ${app?.isExit ? 'bg-red-900/70 border-red-500/30' : 'bg-black/70 border-white/30'} rotate-45 border
                  ${dockConfig?.position === 'top' ? 'bottom-full left-1/2 transform -translate-x-1/2 mt-1 border-b-0 border-r-0' :
                    dockConfig?.position === 'left' ? 'right-full top-1/2 transform -translate-y-1/2 ml-1 border-t-0 border-r-0' :
                    dockConfig?.position === 'right' ? 'left-full top-1/2 transform -translate-y-1/2 mr-1 border-b-0 border-l-0' :
                    'top-full left-1/2 transform -translate-x-1/2 -mt-1 border-r-0 border-b-0'}
                `} />
              </div>

              {/* Configuration Menu for Launchpad - Updated text */}
              {app?.id === 'finder' && showConfigMenu && (
                <div 
                  ref={configMenuRef}
                  className={`
                    absolute backdrop-blur-xl bg-black/80 border border-white/20
                    rounded-xl shadow-2xl p-4 min-w-72 z-50 max-h-96 overflow-y-auto
                    ${dockConfig?.position === 'top' ? 'top-full mt-2' :
                      dockConfig?.position === 'left' ? 'left-full ml-2' :
                      dockConfig?.position === 'right'? 'right-full mr-2' : 'bottom-full mb-2'} 
                    left-1/2 transform -translate-x-1/2
                  `}
                >
                  <div className="text-white text-sm font-thin mb-3">Configuración del Dock</div>
                  
                  {/* Info about new dock behavior */}
                  <div className="mb-4 p-3 bg-blue-500/10 border border-blue-400/30 rounded-xl">
                    <div className="text-blue-300 text-xs font-thin mb-2">🔄 Nuevo Comportamiento</div>
                    <div className="text-white/70 text-xs font-thin">
                      El dock ahora muestra solo:
                      <br />• Plataforma Principal (siempre)
                      <br />• Páginas abiertas del launchpad 
                      <br />• Salir (siempre)
                    </div>
                  </div>
                  
                  {/* Auto-hide toggle */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80 text-sm font-thin">Ocultar automáticamente</span>
                    <button
                      onClick={() => updateConfig('autoHide', !dockConfig?.autoHide)}
                      className={`
                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                        ${dockConfig?.autoHide ? 'bg-blue-500' : 'bg-gray-600'}
                      `}
                    >
                      <span 
                        className={`
                          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${dockConfig?.autoHide ? 'translate-x-6' : 'translate-x-1'}
                        `}
                      />
                    </button>
                  </div>

                  {/* Double-click to open toggle */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80 text-sm font-thin">Doble clic para abrir</span>
                    <button
                      onClick={() => updateUserPreferences(prev => ({ ...prev, doubleClickToOpen: !prev?.doubleClickToOpen }))}
                      className={`
                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                        ${userPreferences?.doubleClickToOpen ? 'bg-blue-500' : 'bg-gray-600'}
                      `}
                    >
                      <span 
                        className={`
                          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${userPreferences?.doubleClickToOpen ? 'translate-x-6' : 'translate-x-1'}
                        `}
                      />
                    </button>
                  </div>

                  {/* Position selector */}
                  <div className="mb-3">
                    <div className="text-white/80 text-sm font-thin mb-2">Posición</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: 'bottom', label: 'Abajo', icon: '⬇️' },
                        { key: 'top', label: 'Arriba', icon: '⬆️' },
                        { key: 'left', label: 'Izquierda', icon: '⬅️' },
                        { key: 'right', label: 'Derecha', icon: '➡️' }
                      ]?.map(({ key, label, icon }) => (
                        <button
                          key={key}
                          onClick={() => updateConfig('position', key)}
                          className={`
                            flex items-center justify-center space-x-1 px-3 py-2 text-xs font-thin rounded-lg
                            border transition-all duration-200
                            ${dockConfig?.position === key 
                              ? 'bg-blue-500/20 border-blue-400 text-blue-300' :'bg-white/5 border-white/20 text-white/60 hover:bg-white/10 hover:text-white/80'
                            }
                          `}
                        >
                          <span>{icon}</span>
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Session Management */}
                  <div className="mb-3 border-t border-white/20 pt-3">
                    <div className="text-white/80 text-sm font-thin mb-2">Gestión de Aplicaciones</div>
                    <div className="space-y-2">
                      <button
                        onClick={closeAllOpenedApps}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-orange-500/20 border border-orange-400/50 text-orange-300 hover:bg-orange-500/30"
                      >
                        🗂️ Cerrar Todas las Apps
                      </button>
                      <button
                        onClick={resetSession}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-red-500/20 border border-red-400/50 text-red-300 hover:bg-red-500/30"
                      >
                        🔄 Reiniciar Sesión
                      </button>
                      <button
                        onClick={handleExportSession}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-green-500/20 border border-green-400/50 text-green-300 hover:bg-green-500/30"
                      >
                        📤 Exportar Sesión
                      </button>
                      <label className="block">
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImportSession}
                          className="hidden"
                        />
                        <div className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-blue-500/20 border border-blue-400/50 text-blue-300 hover:bg-blue-500/30 cursor-pointer text-center">
                          📥 Importar Sesión
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Session Info */}
                  <div className="text-white/40 text-xs font-thin space-y-1">
                    <div>Aplicaciones Abiertas: {sessionState?.openedApps?.length || 0}</div>
                    <div>Recientes: {sessionState?.recentlyAccessed?.length || 0}</div>
                    <div>Solo páginas abiertas aparecen en el dock</div>
                  </div>
                </div>
              )}

              {/* App Context Menu */}
              {showAppContextMenu && contextMenuApp?.id === app?.id && (
                <div 
                  ref={appContextMenuRef}
                  className={`
                    absolute backdrop-blur-xl bg-black/80 border border-white/20
                    rounded-xl shadow-2xl p-3 min-w-48 z-50
                    ${dockConfig?.position === 'top' ? 'top-full mt-2' :
                      dockConfig?.position === 'left' ? 'left-full ml-2' :
                      dockConfig?.position === 'right'? 'right-full mr-2' : 'bottom-full mb-2'} 
                    left-1/2 transform -translate-x-1/2
                  `}
                >
                  <div className="text-white text-sm font-thin mb-2">{app?.name}</div>
                  <div className="space-y-1">
                    {isAppOpen(app?.id) && (
                      <button
                        onClick={(e) => {
                          handleCloseApp(app?.id, e);
                          setShowAppContextMenu(false);
                        }}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-red-500/20 border border-red-400/50 text-red-300 hover:bg-red-500/30 text-left"
                      >
                        ✕ Cerrar Aplicación
                      </button>
                    )}
                    {isAppMinimized(app?.id) && (
                      <button
                        onClick={() => {
                          restoreApp(app?.id);
                          setShowAppContextMenu(false);
                        }}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-blue-500/20 border border-blue-400/50 text-blue-300 hover:bg-blue-500/30 text-left"
                      >
                        🔄 Restaurar
                      </button>
                    )}
                    {!isAppMinimized(app?.id) && isAppOpen(app?.id) && (
                      <button
                        onClick={() => {
                          minimizeApp(app?.id);
                          setShowAppContextMenu(false);
                        }}
                        className="w-full px-3 py-2 text-xs font-thin rounded-lg bg-yellow-500/20 border border-yellow-400/50 text-yellow-300 hover:bg-yellow-500/30 text-left"
                      >
                        ➖ Minimizar
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Dock reflection effect - updated to use filtered apps */}
      <div 
        className={`
          absolute overflow-hidden opacity-20
          ${dockConfig?.position === 'bottom' ? 'top-full left-0 right-0 h-16' :
            dockConfig?.position === 'top' ? 'bottom-full left-0 right-0 h-16' :
            dockConfig?.position === 'left'? 'right-full top-0 bottom-0 w-16' : 'left-full top-0 bottom-0 w-16'}
        `}
      >
        <div 
          className={`
            backdrop-blur-2xl bg-white/5 rounded-2xl border border-white/10 p-2
            ${dockConfig?.position === 'bottom' ? 'transform scale-y-[-1]' :
              dockConfig?.position === 'top' ? 'transform scale-y-[-1]' :
              dockConfig?.position === 'left' ? 'transform scale-x-[-1]' :
              'transform scale-x-[-1]'}
          `}
          style={{
            background: dockConfig?.position === 'left' || dockConfig?.position === 'right' ? 'linear-gradient(to right, rgba(255,255,255,0.1), transparent)': 'linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)'
          }}
        >
          <div className={getDockItemsClasses()}>
            {getFilteredDockApps()?.map((app, index) => (
              <div
                key={`reflection-${app?.id}`}
                className="relative flex items-center justify-center rounded-2xl"
                style={{
                  width: `${48 * getDockItemScale(index)}px`,
                  height: `${48 * getDockItemScale(index)}px`
                }}
              >
                {/* Reflection with gradient container matching launchpad style */}
                <div 
                  className={`
                    w-full h-full rounded-2xl bg-gradient-to-r ${app?.color} 
                    flex items-center justify-center shadow-lg opacity-40
                  `}
                >
                  <div 
                    className="select-none text-white"
                    style={{ 
                      transform: `scale(${getDockItemScale(index)})`,
                      filter: `drop-shadow(0 2px 4px rgba(0,0,0,0.3))`
                    }}
                  >
                    {app?.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalDock;
