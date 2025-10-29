import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LaunchpadDock = ({ config, onConfigChange }) => {
  const navigate = useNavigate();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [showConfigMenu, setShowConfigMenu] = useState(false);
  const configMenuRef = useRef(null);

  const dockApps = [
    {
      id: 'finder',
      name: 'Main Launchpad',
      icon: '🚀',
      route: '/main-launchpad',
      active: true
    },
    {
      id: 'executive',
      name: 'Executive Overview',
      icon: '📊',
      route: '/executive-overview'
    },
    {
      id: 'sifen',
      name: 'SIFEN Invoicing',
      icon: '🧾',
      route: '/sifen-electronic-invoicing'
    },
    {
      id: 'financial',
      name: 'Financial Analytics',
      icon: '💰',
      route: '/financial-analytics'
    },
    {
      id: 'performance',
      name: 'Module Performance',
      icon: '📈',
      route: '/module-performance'
    },
    {
      id: 'compliance',
      name: 'Compliance Monitoring',
      icon: '🛡️',
      route: '/compliance-monitoring'
    },
    {
      id: 'settings',
      name: 'SIFEN Configuration',
      icon: '⚙️',
      route: '/sifen-configuration-management'
    }
  ];

  // Close config menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (configMenuRef?.current && !configMenuRef?.current?.contains(event?.target)) {
        setShowConfigMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDockItemClick = (app) => {
    if (app?.route && app?.route !== '#') {
      navigate(app?.route);
    }
  };

  const handleConfigToggle = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setShowConfigMenu(!showConfigMenu);
  };

  const updateConfig = (key, value) => {
    onConfigChange?.(prev => ({ ...prev, [key]: value }));
    if (key === 'autoHide' && !value) {
      onConfigChange?.(prev => ({ ...prev, isVisible: true }));
    }
  };

  const getDockItemScale = (index) => {
    if (hoveredIndex === null) return 1;
    
    const distance = Math.abs(index - hoveredIndex);
    if (distance === 0) return 1.5;
    if (distance === 1) return 1.2;
    if (distance === 2) return 1.1;
    return 1;
  };

  const getDockPositionClasses = () => {
    const { position } = config || {};
    const baseClasses = "fixed z-50 transition-all duration-300";
    
    const positionClasses = {
      bottom: "bottom-6 left-1/2 transform -translate-x-1/2",
      top: "top-6 left-1/2 transform -translate-x-1/2", 
      left: "left-6 top-1/2 transform -translate-y-1/2",
      right: "right-6 top-1/2 transform -translate-y-1/2"
    };

    const visibilityClass = config?.isVisible ? "opacity-100 translate-y-0" : 
      position === 'bottom' ? "opacity-0 translate-y-full" :
      position === 'top' ? "opacity-0 -translate-y-full" :
      position === 'left' ? "opacity-0 -translate-x-full": "opacity-0 translate-x-full";

    return `${baseClasses} ${positionClasses?.[position] || positionClasses?.bottom} ${visibilityClass}`;
  };

  const getDockContainerClasses = () => {
    const { position } = config || {};
    const isVertical = position === 'left' || position === 'right';
    
    return `backdrop-blur-2xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-2 ${
      isVertical ? 'flex-col' : ''
    }`;
  };

  const getDockItemsClasses = () => {
    const { position } = config || {};
    const isVertical = position === 'left' || position === 'right';
    
    return `flex items-end ${isVertical ? 'flex-col space-y-1' : 'space-x-1'}`;
  };

  return (
    <div className={getDockPositionClasses()}>
      {/* Dock Container */}
      <div className={getDockContainerClasses()}>
        <div className={getDockItemsClasses()}>
          {dockApps?.map((app, index) => (
            <div
              key={app?.id}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleDockItemClick(app)}
              onContextMenu={app?.id === 'finder' ? handleConfigToggle : undefined}
            >
              {/* Dock Icon */}
              <div
                className={`
                  relative flex items-center justify-center
                  rounded-2xl transition-all duration-300 ease-out
                  hover:bg-white/10
                  ${app?.active ? 'bg-white/20 shadow-lg' : ''}
                `}
                style={{
                  width: `${48 * getDockItemScale(index)}px`,
                  height: `${48 * getDockItemScale(index)}px`,
                  transform: (() => {
                    const scale = getDockItemScale(index);
                    const { position } = config || {};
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
                <span 
                  className="select-none transition-all duration-300"
                  style={{ fontSize: `${20 * getDockItemScale(index)}px` }}
                >
                  {app?.icon}
                </span>

                {/* Active indicator */}
                {app?.active && (
                  <div className={`
                    absolute w-1 h-1 bg-white rounded-full
                    ${config?.position === 'top' ? '-top-1 left-1/2 transform -translate-x-1/2' :
                      config?.position === 'left' ? '-left-1 top-1/2 transform -translate-y-1/2' :
                      config?.position === 'right' ? '-right-1 top-1/2 transform -translate-y-1/2' :
                      '-bottom-1 left-1/2 transform -translate-x-1/2'}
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

              {/* Enhanced Tooltip */}
              <div className={`
                absolute ${
                  config?.position === 'top' ? 'top-full mt-2' :
                  config?.position === 'left' ? 'left-full ml-2 top-1/2 transform -translate-y-1/2' :
                  config?.position === 'right' ? 'right-full mr-2 top-1/2 transform -translate-y-1/2' :
                  'bottom-full mb-2'
                } left-1/2 transform -translate-x-1/2
                px-3 py-2 backdrop-blur-xl bg-black/70 text-white text-xs
                rounded-xl border border-white/30 whitespace-nowrap
                transition-all duration-200 shadow-lg
                ${hoveredIndex === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}
              `}>
                {app?.name}
                {/* Tooltip arrow */}
                <div className={`
                  absolute w-2 h-2 bg-black/70 rotate-45 border border-white/30
                  ${config?.position === 'top' ? 'bottom-full left-1/2 transform -translate-x-1/2 mt-1 border-b-0 border-r-0' :
                    config?.position === 'left' ? 'right-full top-1/2 transform -translate-y-1/2 ml-1 border-t-0 border-r-0' :
                    config?.position === 'right' ? 'left-full top-1/2 transform -translate-y-1/2 mr-1 border-b-0 border-l-0' :
                    'top-full left-1/2 transform -translate-x-1/2 -mt-1 border-r-0 border-b-0'}
                `} />
              </div>

              {/* Configuration Menu for Launchpad */}
              {app?.id === 'finder' && showConfigMenu && (
                <div 
                  ref={configMenuRef}
                  className={`
                    absolute backdrop-blur-xl bg-black/80 border border-white/20
                    rounded-xl shadow-2xl p-4 min-w-64 z-50
                    ${config?.position === 'top' ? 'top-full mt-2' :
                      config?.position === 'left' ? 'left-full ml-2' :
                      config?.position === 'right'? 'right-full mr-2' : 'bottom-full mb-2'} 
                    left-1/2 transform -translate-x-1/2
                  `}
                >
                  <div className="text-white text-sm font-medium mb-3">Dock Settings</div>
                  
                  {/* Auto-hide toggle */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80 text-sm">Auto-hide</span>
                    <button
                      onClick={() => updateConfig('autoHide', !config?.autoHide)}
                      className={`
                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                        ${config?.autoHide ? 'bg-blue-500' : 'bg-gray-600'}
                      `}
                    >
                      <span 
                        className={`
                          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${config?.autoHide ? 'translate-x-6' : 'translate-x-1'}
                        `}
                      />
                    </button>
                  </div>

                  {/* Position selector */}
                  <div className="mb-3">
                    <div className="text-white/80 text-sm mb-2">Position</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: 'bottom', label: 'Bottom', icon: '⬇️' },
                        { key: 'top', label: 'Top', icon: '⬆️' },
                        { key: 'left', label: 'Left', icon: '⬅️' },
                        { key: 'right', label: 'Right', icon: '➡️' }
                      ]?.map(({ key, label, icon }) => (
                        <button
                          key={key}
                          onClick={() => updateConfig('position', key)}
                          className={`
                            flex items-center justify-center space-x-1 px-3 py-2 text-xs rounded-lg
                            border transition-all duration-200
                            ${config?.position === key 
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

                  <div className="text-white/40 text-xs">
                    Right-click Launchpad to configure
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Dock reflection effect */}
      <div 
        className={`
          absolute overflow-hidden opacity-20
          ${config?.position === 'bottom' ? 'top-full left-0 right-0 h-16' :
            config?.position === 'top' ? 'bottom-full left-0 right-0 h-16' :
            config?.position === 'left'? 'right-full top-0 bottom-0 w-16' : 'left-full top-0 bottom-0 w-16'}
        `}
      >
        <div 
          className={`
            backdrop-blur-2xl bg-white/5 rounded-2xl border border-white/10 p-2
            ${config?.position === 'bottom' ? 'transform scale-y-[-1]' :
              config?.position === 'top' ? 'transform scale-y-[-1]' :
              config?.position === 'left' ? 'transform scale-x-[-1]' :
              'transform scale-x-[-1]'}
          `}
          style={{
            background: config?.position === 'left' || config?.position === 'right' ? 'linear-gradient(to right, rgba(255,255,255,0.1), transparent)': 'linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)'
          }}
        >
          <div className={getDockItemsClasses()}>
            {dockApps?.map((app, index) => (
              <div
                key={`reflection-${app?.id}`}
                className="relative flex items-center justify-center rounded-2xl"
                style={{
                  width: `${48 * getDockItemScale(index)}px`,
                  height: `${48 * getDockItemScale(index)}px`
                }}
              >
                <span 
                  className="select-none opacity-40"
                  style={{ fontSize: `${20 * getDockItemScale(index)}px` }}
                >
                  {app?.icon}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaunchpadDock;