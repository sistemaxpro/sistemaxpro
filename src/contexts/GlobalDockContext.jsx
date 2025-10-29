import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Create context for global dock
const GlobalDockContext = createContext({});

export const useGlobalDock = () => {
  const context = useContext(GlobalDockContext);
  if (!context) {
    throw new Error('useGlobalDock must be used within GlobalDockProvider');
  }
  return context;
};

export const GlobalDockProvider = ({ children }) => {
  const location = useLocation();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Enhanced session management for dock configuration
  const [dockConfig, setDockConfig] = useState(() => {
    try {
      const savedConfig = localStorage.getItem('globalDockConfig');
      return savedConfig ? JSON.parse(savedConfig) : {
        autoHide: false,
        position: 'bottom', // bottom, left, right, top
        isVisible: true,
        isGlobal: true,
        theme: 'glass', // glass, dark, light
        size: 'medium', // small, medium, large
        animationSpeed: 'normal' // slow, normal, fast
      };
    } catch (error) {
      console.warn('Failed to load dock configuration:', error);
      return {
        autoHide: false,
        position: 'bottom',
        isVisible: true,
        isGlobal: true,
        theme: 'glass',
        size: 'medium',
        animationSpeed: 'normal'
      };
    }
  });

  // Session state for opened applications and their windows
  const [sessionState, setSessionState] = useState(() => {
    try {
      const savedSession = sessionStorage.getItem('dockSessionState');
      return savedSession ? JSON.parse(savedSession) : {
        openedApps: [], // Apps currently "running" in session
        recentlyAccessed: [], // Recently accessed apps for quick access
        customAppOrder: null, // User-customized app order
        windowStates: {}, // Window states for each app (minimized, maximized, etc.)
        lastActiveApp: null, // Last app user interacted with
        sessionStartTime: new Date()?.toISOString()
      };
    } catch (error) {
      console.warn('Failed to load session state:', error);
      return {
        openedApps: [],
        recentlyAccessed: [],
        customAppOrder: null,
        windowStates: {},
        lastActiveApp: null,
        sessionStartTime: new Date()?.toISOString()
      };
    }
  });

  // User preferences that persist across browser sessions
  const [userPreferences, setUserPreferences] = useState(() => {
    try {
      const savedPreferences = localStorage.getItem('dockUserPreferences');
      return savedPreferences ? JSON.parse(savedPreferences) : {
        favoriteApps: [], // User's favorite apps
        hiddenApps: [], // Apps user wants to hide from dock
        customShortcuts: {}, // Custom keyboard shortcuts
        notifications: true, // Show dock notifications
        soundEnabled: false, // Enable sound effects
        hoverDelay: 300, // Hover delay in milliseconds
        doubleClickToOpen: false, // Require double-click to open apps
        showOnlyOpenedApps: false // Show only opened apps in dock
      };
    } catch (error) {
      console.warn('Failed to load user preferences:', error);
      return {
        favoriteApps: [],
        hiddenApps: [],
        customShortcuts: {},
        notifications: true,
        soundEnabled: false,
        hoverDelay: 300,
        doubleClickToOpen: false,
        showOnlyOpenedApps: false
      };
    }
  });

  // Save configuration to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('globalDockConfig', JSON.stringify(dockConfig));
    } catch (error) {
      console.warn('Failed to save dock configuration:', error);
    }
  }, [dockConfig]);

  // Save session state to sessionStorage whenever it changes
  useEffect(() => {
    try {
      sessionStorage.setItem('dockSessionState', JSON.stringify(sessionState));
    } catch (error) {
      console.warn('Failed to save session state:', error);
    }
  }, [sessionState]);

  // Save user preferences to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('dockUserPreferences', JSON.stringify(userPreferences));
    } catch (error) {
      console.warn('Failed to save user preferences:', error);
    }
  }, [userPreferences]);

  // Track active route for dock highlighting and session management
  const [activeRoute, setActiveRoute] = useState(location?.pathname);

  useEffect(() => {
    const newRoute = location?.pathname;
    setActiveRoute(newRoute);
    
    // Update session state when route changes
    if (newRoute && newRoute !== '/') {
      setSessionState(prev => {
        const appId = getAppIdFromRoute(newRoute);
        if (!appId) return prev;

        // Add to opened apps if not already there
        const openedApps = prev?.openedApps?.includes(appId) 
          ? prev?.openedApps 
          : [...(prev?.openedApps || []), appId];

        // Update recently accessed (keep last 5)
        const recentlyAccessed = [
          appId,
          ...(prev?.recentlyAccessed || [])?.filter(id => id !== appId)
        ]?.slice(0, 5);

        return {
          ...prev,
          openedApps,
          recentlyAccessed,
          lastActiveApp: appId,
          windowStates: {
            ...prev?.windowStates,
            [appId]: {
              ...prev?.windowStates?.[appId],
              lastAccessed: new Date()?.toISOString(),
              isActive: true
            }
          }
        };
      });
    }
  }, [location?.pathname]);

  // Auto-hide functionality with global mouse tracking
  useEffect(() => {
    if (!dockConfig?.autoHide) return;

    let hideTimeout;

    const handleMouseMove = (e) => {
      setMousePosition({ x: e?.clientX, y: e?.clientY });
      
      const shouldShow = (() => {
        const threshold = 100;
        const { position } = dockConfig;
        
        switch (position) {
          case 'bottom':
            return e?.clientY > window?.innerHeight - threshold;
          case 'top':
            return e?.clientY < threshold;
          case 'left':
            return e?.clientX < threshold;
          case 'right':
            return e?.clientX > window?.innerWidth - threshold;
          default:
            return true;
        }
      })();

      // Clear existing timeout
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }

      if (shouldShow && !dockConfig?.isVisible) {
        setDockConfig(prev => ({ ...prev, isVisible: true }));
      } else if (!shouldShow && dockConfig?.isVisible) {
        // Add configurable delay before hiding
        const delay = userPreferences?.hoverDelay || 1000;
        hideTimeout = setTimeout(() => {
          setDockConfig(prev => ({ ...prev, isVisible: false }));
        }, delay);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hideTimeout) {
        clearTimeout(hideTimeout);
      }
    };
  }, [dockConfig?.autoHide, dockConfig?.isVisible, dockConfig?.position, userPreferences?.hoverDelay]);

  // Helper function to get app ID from route
  const getAppIdFromRoute = (route) => {
    const routeMap = {
      '/main-launchpad': 'finder',
      '/ai-insights': 'ai-insights',
      '/executive-overview': 'executive',
      '/sifen-electronic-invoicing': 'sifen',
      '/financial-analytics': 'financial',
      '/module-performance': 'performance',
      '/compliance-monitoring': 'compliance',
      '/tenant-operations': 'tenant',
      '/sifen-document-processing': 'sifen-processing',
      '/sifen-agent-orchestrator': 'sifen-orchestrator',
      '/sifen-configuration-management': 'settings',
      '/saa-s-platform-configuration': 'saas-configuration'
    };
    return routeMap?.[route] || null;
  };

  // Enhanced configuration update function
  const updateDockConfig = (updater) => {
    setDockConfig(prev => {
      const newConfig = typeof updater === 'function' ? updater(prev) : updater;
      
      // Special handling for auto-hide toggle
      if ('autoHide' in newConfig && !newConfig?.autoHide && !newConfig?.isVisible) {
        newConfig.isVisible = true;
      }
      
      return { ...prev, ...newConfig };
    });
  };

  // Session management functions
  const updateSessionState = (updater) => {
    setSessionState(prev => {
      return typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
    });
  };

  const updateUserPreferences = (updater) => {
    setUserPreferences(prev => {
      return typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
    });
  };

  // App management functions
  const openApp = (appId) => {
    updateSessionState(prev => ({
      ...prev,
      openedApps: prev?.openedApps?.includes(appId) 
        ? prev?.openedApps 
        : [...(prev?.openedApps || []), appId],
      lastActiveApp: appId,
      windowStates: {
        ...prev?.windowStates,
        [appId]: {
          ...prev?.windowStates?.[appId],
          isOpen: true,
          openedAt: new Date()?.toISOString()
        }
      }
    }));
  };

  const closeApp = (appId) => {
    updateSessionState(prev => ({
      ...prev,
      openedApps: (prev?.openedApps || [])?.filter(id => id !== appId),
      windowStates: {
        ...prev?.windowStates,
        [appId]: {
          ...prev?.windowStates?.[appId],
          isOpen: false,
          closedAt: new Date()?.toISOString()
        }
      }
    }));
  };

  const minimizeApp = (appId) => {
    updateSessionState(prev => ({
      ...prev,
      windowStates: {
        ...prev?.windowStates,
        [appId]: {
          ...prev?.windowStates?.[appId],
          isMinimized: true,
          minimizedAt: new Date()?.toISOString()
        }
      }
    }));
  };

  const restoreApp = (appId) => {
    updateSessionState(prev => ({
      ...prev,
      windowStates: {
        ...prev?.windowStates,
        [appId]: {
          ...prev?.windowStates?.[appId],
          isMinimized: false,
          restoredAt: new Date()?.toISOString()
        }
      }
    }));
  };

  // Reset session (clear all opened apps and states)
  const resetSession = () => {
    const newSessionState = {
      openedApps: [],
      recentlyAccessed: [],
      customAppOrder: null,
      windowStates: {},
      lastActiveApp: null,
      sessionStartTime: new Date()?.toISOString()
    };
    setSessionState(newSessionState);
    try {
      sessionStorage.setItem('dockSessionState', JSON.stringify(newSessionState));
    } catch (error) {
      console.warn('Failed to reset session:', error);
    }
  };

  // Export session data for backup/restore
  const exportSessionData = () => {
    return {
      dockConfig,
      sessionState,
      userPreferences,
      exportedAt: new Date()?.toISOString()
    };
  };

  // Import session data from backup
  const importSessionData = (data) => {
    try {
      if (data?.dockConfig) {
        setDockConfig(data?.dockConfig);
      }
      if (data?.sessionState) {
        setSessionState(data?.sessionState);
      }
      if (data?.userPreferences) {
        setUserPreferences(data?.userPreferences);
      }
      return true;
    } catch (error) {
      console.warn('Failed to import session data:', error);
      return false;
    }
  };

  const value = {
    // Configuration
    dockConfig,
    updateDockConfig,
    
    // Session state
    sessionState,
    updateSessionState,
    
    // User preferences
    userPreferences,
    updateUserPreferences,
    
    // Navigation
    activeRoute,
    mousePosition,
    
    // App management
    openApp,
    closeApp,
    minimizeApp,
    restoreApp,
    
    // Session management
    resetSession,
    exportSessionData,
    importSessionData,
    
    // Utility
    getAppIdFromRoute
  };

  return (
    <GlobalDockContext.Provider value={value}>
      {children}
    </GlobalDockContext.Provider>
  );
};
