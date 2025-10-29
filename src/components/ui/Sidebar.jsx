import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Sidebar = ({ isCollapsed = false, onToggle, className = '' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [alerts] = useState({
    '/compliance-monitoring': 3,
    '/financial-analytics': 1
  });

  const navigationItems = [
    {
      label: 'Resumen Ejecutivo',
      path: '/executive-overview',
      icon: 'BarChart3',
      description: 'Métricas estratégicas de plataforma y KPIs'
    },
    {
      label: 'Operaciones de Inquilinos',
      path: '/tenant-operations', 
      icon: 'Users',
      description: 'Gestión y monitoreo multi-inquilino'
    },
    {
      label: 'Rendimiento de Módulos',
      path: '/module-performance',
      icon: 'Activity',
      description: 'Analítica de rendimiento del sistema y uso'
    },
    {
      label: 'Análisis Financiero',
      path: '/financial-analytics',
      icon: 'DollarSign',
      description: 'Análisis de ingresos e insights de facturación'
    },
    {
      label: 'Monitoreo de Cumplimiento',
      path: '/compliance-monitoring',
      icon: 'Shield',
      description: 'Cumplimiento SIFEN y seguimiento de auditoría'
    }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const isActivePath = (path) => {
    return location?.pathname === path;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-sidebar transition-all duration-300 ease-out ${
        isCollapsed ? 'w-16' : 'w-70'
      } ${className}`}>
        
        {/* Sidebar Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div>
                <h2 className="text-sm font-semibold text-foreground">Navegación</h2>
                <p className="text-xs text-muted-foreground mt-1">Panel de Análisis</p>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="hidden lg:flex"
            >
              <Icon name={isCollapsed ? "ChevronRight" : "ChevronLeft"} size={16} />
            </Button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-2">
          {navigationItems?.map((item) => {
            const isActive = isActivePath(item?.path);
            const alertCount = alerts?.[item?.path];
            
            return (
              <div key={item?.path} className="relative">
                <button
                  onClick={() => handleNavigation(item?.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 group ${
                    isActive 
                      ? 'bg-primary text-primary-foreground shadow-neumorphic-inset' 
                      : 'text-foreground hover:bg-muted hover:shadow-neumorphic-outset'
                  }`}
                  title={isCollapsed ? item?.label : item?.description}
                >
                  <div className="relative flex-shrink-0">
                    <Icon 
                      name={item?.icon} 
                      size={20} 
                      className={isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}
                    />
                    {alertCount && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-error-foreground text-xs rounded-full flex items-center justify-center">
                        {alertCount}
                      </span>
                    )}
                  </div>
                  
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium ${
                        isActive ? 'text-primary-foreground' : 'text-foreground'
                      }`}>
                        {item?.label}
                      </div>
                      <div className={`text-xs mt-0.5 ${
                        isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
                      }`}>
                        {item?.description}
                      </div>
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        {!isCollapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border bg-muted/30">
            <div className="text-xs text-muted-foreground">
              <div className="font-medium">Centro de Análisis SaaS</div>
              <div className="mt-1">Versión 2.1.0</div>
              <div className="mt-1">© 2025 Plataforma de Análisis</div>
            </div>
          </div>
        )}
      </aside>
      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-sidebar">
        <div className="flex items-center justify-around py-2">
          {navigationItems?.slice(0, 4)?.map((item) => {
            const isActive = isActivePath(item?.path);
            const alertCount = alerts?.[item?.path];
            
            return (
              <button
                key={item?.path}
                onClick={() => handleNavigation(item?.path)}
                className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <div className="relative">
                  <Icon name={item?.icon} size={20} />
                  {alertCount && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-error-foreground text-xs rounded-full flex items-center justify-center">
                      {alertCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium">{item?.label?.split(' ')?.[0]}</span>
              </button>
            );
          })}
          
          {/* More Menu for Mobile */}
          <button className="flex flex-col items-center space-y-1 px-3 py-2 rounded-lg text-muted-foreground">
            <Icon name="MoreHorizontal" size={20} />
            <span className="text-xs font-medium">Más</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;