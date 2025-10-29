import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LaunchpadIcon from './components/LaunchpadIcon';
import LaunchpadSearch from './components/LaunchpadSearch';
// Import Heroicons to match GlobalDock
import {
  ArrowPathIcon,
  ArrowTrendingUpIcon,
  ArrowUpTrayIcon,
  ArrowsRightLeftIcon,
  BellIcon,
  BuildingOfficeIcon,
  ChartPieIcon,
  ClipboardDocumentListIcon,
  CloudArrowUpIcon,
  Cog6ToothIcon,
  CogIcon,
  CubeIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  IdentificationIcon,
  KeyIcon,
  LockClosedIcon,
  QuestionMarkCircleIcon,
  ReceiptPercentIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  UserCircleIcon,
  UserGroupIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';

const MainLaunchpad = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [screenSize, setScreenSize] = useState('desktop');
  const searchInputRef = useRef(null);

  // Application data organized by categories for better mobile organization
  // Updated to use Heroicons matching the GlobalDock implementation
  const applications = [
    {
      id: 'global-user-catalog',
      name: 'Catálogo Global de Usuarios',
      route: '/global-user-catalog',
      icon: <UsersIcon className="w-10 h-10" />,
      color: 'from-blue-400 to-blue-600',
      description: 'Directorio global de usuarios',
      category: 'core',
      priority: 1,
    },
    // Core Business Apps (Priority 1)
    {
      id: 'executive-overview',
      name: 'Resumen Ejecutivo',
      route: '/executive-overview',
      icon: <ChartPieIcon className="w-10 h-10" />,
      color: 'from-blue-500 to-blue-600',
      description: 'Información estratégica y KPIs',
      category: 'core',
      priority: 1,
    },
    {
      id: 'sifen-electronic-invoicing',
      name: 'Facturación Electrónica SIFEN',
      route: '/sifen-electronic-invoicing',
      icon: <ReceiptPercentIcon className="w-10 h-10" />,
      color: 'from-green-500 to-green-600',
      description: 'Gestión de facturas electrónicas',
      category: 'core',
      priority: 1,
    },
    {
      id: 'financial-analytics',
      name: 'Análisis Financiero',
      route: '/financial-analytics',
      icon: <CurrencyDollarIcon className="w-10 h-10" />,
      color: 'from-yellow-500 to-yellow-600',
      description: 'Seguimiento de ingresos y finanzas',
      category: 'core',
      priority: 1,
    },
    {
      id: 'compliance-monitoring',
      name: 'Monitoreo de Cumplimiento',
      route: '/compliance-monitoring',
      icon: <ShieldCheckIcon className="w-10 h-10" />,
      color: 'from-red-500 to-red-600',
      description: 'Seguimiento de cumplimiento regulatorio',
      category: 'core',
      priority: 1,
    },
    // AI & Intelligence (NEW - Priority 1)
    {
      id: 'ai-insights',
      name: 'Insights con IA',
      route: '/ai-insights',
      icon: <SparklesIcon className="w-10 h-10" />,
      color: 'from-purple-500 to-pink-600',
      description: 'Análisis inteligente y recomendaciones IA',
      category: 'core',
      priority: 1,
    },
    // Business Intelligence (Priority 2)
    {
      id: 'module-performance',
      name: 'Rendimiento de Módulos',
      route: '/module-performance',
      icon: <ArrowTrendingUpIcon className="w-10 h-10" />,
      color: 'from-purple-500 to-purple-600',
      description: 'Métricas de rendimiento del sistema',
      category: 'analytics',
      priority: 2,
    },
    {
      id: 'tenant-operations',
      name: 'Operaciones de Tenants',
      route: '/tenant-operations',
      icon: <BuildingOfficeIcon className="w-10 h-10" />,
      color: 'from-indigo-500 to-indigo-600',
      description: 'Gestión multi-inquilino',
      category: 'analytics',
      priority: 2,
    },
    {
      id: 'tenant-management-dashboard',
      name: 'Dashboard de Tenants',
      route: '/tenant-management-dashboard',
      icon: <Squares2X2Icon className="w-10 h-10" />,
      color: 'from-indigo-400 to-blue-500',
      description: 'Panel ejecutivo para cada tenant',
      category: 'analytics',
      priority: 2,
    },
    // Configuration & Processing (Priority 3)
    {
      id: 'sifen-configuration',
      name: 'Configuración SIFEN',
      route: '/sifen-configuration-management',
      icon: <CogIcon className="w-10 h-10" />,
      color: 'from-gray-500 to-gray-600',
      description: 'Gestión de configuración del sistema',
      category: 'management',
      priority: 3,
    },
    {
      id: 'saa-s-platform-configuration',
      name: 'Config. Plataforma SaaS',
      route: '/saa-s-platform-configuration',
      icon: <Cog6ToothIcon className="w-10 h-10" />,
      color: 'from-slate-500 to-slate-700',
      description: 'Branding y parámetros SaaS',
      category: 'management',
      priority: 3,
    },
    {
      id: 'tenant-configuration-builder',
      name: 'Constructor de Páginas',
      route: '/tenant-configuration-page-builder',
      icon: <CubeIcon className="w-10 h-10" />,
      color: 'from-purple-400 to-indigo-400',
      description: 'Construcción de layouts y widgets',
      category: 'management',
      priority: 3,
    },
    {
      id: 'tenant-user-management',
      name: 'Usuarios del Tenant',
      route: '/tenant-user-management',
      icon: <UserCircleIcon className="w-10 h-10" />,
      color: 'from-emerald-400 to-cyan-500',
      description: 'Alta, roles y estado de usuarios',
      category: 'management',
      priority: 3,
    },
    {
      id: 'role-permission-management',
      name: 'Roles y Permisos',
      route: '/role-permission-management',
      icon: <KeyIcon className="w-10 h-10" />,
      color: 'from-orange-400 to-amber-500',
      description: 'Control granular de accesos',
      category: 'management',
      priority: 3,
    },
    {
      id: 'user-assignment-access-control',
      name: 'Accesos Delegados',
      route: '/user-assignment-access-control',
      icon: <LockClosedIcon className="w-10 h-10" />,
      color: 'from-rose-400 to-red-500',
      description: 'Asignación de perfiles por área',
      category: 'management',
      priority: 3,
    },
    {
      id: 'sifen-document-processing',
      name: 'Procesamiento de Documentos',
      route: '/sifen-document-processing',
      icon: <DocumentTextIcon className="w-10 h-10" />,
      color: 'from-teal-500 to-teal-600',
      description: 'Gestión de flujo de documentos',
      category: 'management',
      priority: 3,
    },
    {
      id: 'sifen-agent-orchestrator',
      name: 'Orquestador IA SIFEN',
      route: '/sifen-agent-orchestrator',
      icon: <ServerStackIcon className="w-10 h-10" />,
      color: 'from-fuchsia-500 to-rose-600',
      description: 'Coordina agentes multi-rol y monitorea ejecuciones',
      category: 'management',
      priority: 3,
    },
    // Contact & Customer Apps
    {
      id: 'contact-management-hub',
      name: 'Gestión de Contactos',
      route: '/contact-management-hub',
      icon: <UserGroupIcon className="w-10 h-10" />,
      color: 'from-sky-500 to-blue-500',
      description: 'Gestión omnicanal de contactos',
      category: 'contacts',
      priority: 3,
    },
    {
      id: 'contact-profile-details',
      name: 'Perfil de Contacto',
      route: '/contact-profile-details',
      icon: <IdentificationIcon className="w-10 h-10" />,
      color: 'from-indigo-400 to-purple-500',
      description: '360° de clientes y prospectos',
      category: 'contacts',
      priority: 3,
    },
    {
      id: 'contact-kardex-history',
      name: 'Kardex de Contacto',
      route: '/contact-kardex-transaction-history',
      icon: <ArrowPathIcon className="w-10 h-10" />,
      color: 'from-teal-400 to-emerald-500',
      description: 'Historial transaccional y eventos',
      category: 'contacts',
      priority: 3,
    },
    // Migration & Data
    {
      id: 'data-migration-catalog',
      name: 'Catálogo de Migraciones',
      route: '/data-migration-catalog',
      icon: <CloudArrowUpIcon className="w-10 h-10" />,
      color: 'from-slate-400 to-slate-600',
      description: 'Fuentes, lotes y mapeos disponibles',
      category: 'migration',
      priority: 3,
    },
    {
      id: 'field-mapping-transformation',
      name: 'Mapeo de Campos',
      route: '/field-mapping-transformation',
      icon: <ArrowsRightLeftIcon className="w-10 h-10" />,
      color: 'from-violet-500 to-violet-700',
      description: 'Transformaciones y reglas de datos',
      category: 'migration',
      priority: 3,
    },
    {
      id: 'migration-processing-monitoring',
      name: 'Monitor de Migraciones',
      route: '/migration-processing-monitoring',
      icon: <ArrowUpTrayIcon className="w-10 h-10" />,
      color: 'from-orange-400 to-red-400',
      description: 'Pipeline ETL y estados de ejecución',
      category: 'migration',
      priority: 3,
    },
    // Utility Apps (Priority 4)
    {
      id: 'reports',
      name: 'Reportes',
      route: '#',
      icon: <ClipboardDocumentListIcon className="w-10 h-10" />,
      color: 'from-orange-500 to-orange-600',
      description: 'Herramientas de reportes detallados',
      category: 'utility',
      priority: 4,
    },
    {
      id: 'notifications',
      name: 'Notificaciones',
      route: '#',
      icon: <BellIcon className="w-10 h-10" />,
      color: 'from-pink-500 to-pink-600',
      description: 'Alertas y mensajes del sistema',
      category: 'utility',
      priority: 4,
    },
    {
      id: 'settings',
      name: 'Configuración',
      route: '#',
      icon: <WrenchScrewdriverIcon className="w-10 h-10" />,
      color: 'from-slate-500 to-slate-600',
      description: 'Preferencias de la aplicación',
      category: 'utility',
      priority: 4,
    },
    {
      id: 'help',
      name: 'Ayuda y Soporte',
      route: '#',
      icon: <QuestionMarkCircleIcon className="w-10 h-10" />,
      color: 'from-cyan-500 to-cyan-600',
      description: 'Documentación y soporte',
      category: 'utility',
      priority: 4,
    },
  ];

  // Responsive grid configuration
  const getGridConfig = () => {
    switch (screenSize) {
      case 'mobile':
        return { cols: 4, rows: 5, appsPerPage: 20 }; // 4x5 grid for mobile
      case 'tablet':
        return { cols: 5, rows: 4, appsPerPage: 20 }; // 5x4 grid for tablet
      case 'desktop':
      default:
        return { cols: 7, rows: 5, appsPerPage: 35 }; // 7x5 grid for desktop
    }
  };

  const { cols, appsPerPage } = getGridConfig();

  // Sort applications by priority and category for better organization
  const organizedApps = [...applications]?.sort((a, b) => {
    if (a?.priority !== b?.priority) {
      return a?.priority - b?.priority;
    }
    return a?.name?.localeCompare(b?.name);
  });

  const totalPages = Math.ceil(organizedApps?.length / appsPerPage);

  // Screen size detection
  useEffect(() => {
    const detectScreenSize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    detectScreenSize();
    window.addEventListener('resize', detectScreenSize);
    return () => window.removeEventListener('resize', detectScreenSize);
  }, []);

  // Reset page when screen size changes
  useEffect(() => {
    setCurrentPage(0);
  }, [screenSize]);

  // Filter applications based on search term
  const filteredApps = organizedApps?.filter(
    (app) =>
      app?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
      app?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  const getCurrentPageApps = () => {
    if (searchTerm) return filteredApps;
    const startIndex = currentPage * appsPerPage;
    return organizedApps?.slice(startIndex, startIndex + appsPerPage);
  };

  // Handle keyboard input for search
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Prevent triggering search when user is typing in input fields
      if (e?.target?.tagName === 'INPUT' || e?.target?.tagName === 'TEXTAREA') {
        return;
      }

      // Trigger search on any letter/number key
      if (e?.key?.match(/^[a-zA-Z0-9\s]$/)) {
        setShowSearch(true);
        setSearchTerm(e?.key === ' ' ? '' : e?.key);
      }
    };

    const handleKeyDown = (e) => {
      // Prevent triggering search when user is typing in input fields
      if (e?.target?.tagName === 'INPUT' || e?.target?.tagName === 'TEXTAREA') {
        return;
      }

      // Handle escape key
      if (e?.key === 'Escape') {
        setShowSearch(false);
        setSearchTerm('');
      }

      // Handle Cmd+Space or Ctrl+Space for spotlight (macOS style)
      if ((e?.metaKey || e?.ctrlKey) && e?.key === ' ') {
        e?.preventDefault();
        setShowSearch(true);
        setSearchTerm('');
      }

      // Handle Space bar for spotlight search
      if (e?.key === ' ' && !showSearch) {
        e?.preventDefault();
        setShowSearch(true);
        setSearchTerm('');
      }

      // Handle F3 key for search (alternative trigger)
      if (e?.key === 'F3') {
        e?.preventDefault();
        setShowSearch(true);
        setSearchTerm('');
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSearch]);

  // Focus search input when shown
  useEffect(() => {
    if (showSearch && searchInputRef?.current) {
      searchInputRef?.current?.focus();
    }
  }, [showSearch]);

  const handleAppClick = (app) => {
    if (app?.route && app?.route !== '#') {
      navigate(app?.route);
    }
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  // Mobile swipe handlers
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e?.targetTouches?.[0]?.clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e?.targetTouches?.[0]?.clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && totalPages > 1) {
      handleNextPage();
    }
    if (isRightSwipe && totalPages > 1) {
      handlePrevPage();
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dynamic Background with Big Sur-style gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 20% 50%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(168, 85, 247, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse at 40% 80%, rgba(236, 72, 153, 0.2) 0%, transparent 50%),
            linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)
          `,
        }}
      />
      {/* Parallax background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        />
        <div
          className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-sm" />
      {/* Main launchpad container */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Applications Grid */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-6xl">
            {/* Responsive Grid container */}
            <div
              className={`
              grid justify-items-center
              gap-4 sm:gap-6 md:gap-8 lg:gap-12
              ${screenSize === 'mobile' ? 'grid-cols-4' : ''}
              ${screenSize === 'tablet' ? 'grid-cols-5' : ''}
              ${screenSize === 'desktop' ? 'grid-cols-7' : ''}
            `}
            >
              {getCurrentPageApps()?.map((app, index) => (
                <LaunchpadIcon
                  key={`${app?.id}-${currentPage}`}
                  app={app}
                  onClick={() => handleAppClick(app)}
                  delay={index * (screenSize === 'mobile' ? 30 : 50)}
                  screenSize={screenSize}
                />
              ))}
            </div>

            {/* Mobile Organization Info */}
            {screenSize === 'mobile' && (
              <div className="mt-6 text-center">
                <p className="text-xs text-white/60">
                  Desliza para navegar • {currentPage + 1} de {totalPages}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Page indicators - Responsive positioning */}
        {!searchTerm && totalPages > 1 && (
          <div
            className={`
            absolute left-1/2 transform -translate-x-1/2
            ${screenSize === 'mobile' ? 'bottom-20' : 'bottom-24'}
          `}
          >
            <div className="flex items-center space-x-3 backdrop-blur-xl bg-white/10 rounded-full px-6 py-3 border border-white/20">
              {Array.from({ length: totalPages })?.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index)}
                  className={`
                    rounded-full transition-all duration-300 transform hover:scale-125
                    ${screenSize === 'mobile' ? 'w-2 h-2' : 'w-3 h-3'}
                    ${
                      index === currentPage ? 'bg-white shadow-lg' : 'bg-white/40 hover:bg-white/60'
                    }
                  `}
                />
              ))}
            </div>
          </div>
        )}

        {/* Navigation arrows - Hidden on mobile, show swipe gesture instead */}
        {!searchTerm && totalPages > 1 && screenSize !== 'mobile' && (
          <>
            <button
              onClick={handlePrevPage}
              className="absolute left-8 top-1/2 transform -translate-y-1/2 backdrop-blur-xl bg-white/10 hover:bg-white/20 rounded-full p-4 border border-white/20 transition-all duration-300 hover:scale-110"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={handleNextPage}
              className="absolute right-8 top-1/2 transform -translate-y-1/2 backdrop-blur-xl bg-white/10 hover:bg-white/20 rounded-full p-4 border border-white/20 transition-all duration-300 hover:scale-110"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </>
        )}
      </div>
      {/* Search Overlay */}
      <LaunchpadSearch
        show={showSearch}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onClose={() => {
          setShowSearch(false);
          setSearchTerm('');
        }}
        filteredApps={filteredApps}
        onAppClick={handleAppClick}
        ref={searchInputRef}
      />
    </div>
  );
};

export default MainLaunchpad;
