import React, { useState } from 'react';
import Icon from '../AppIcon';
import Button from './Button';
import Select from './Select';

const Header = ({ isCollapsed = false, onToggleSidebar, className = '' }) => {
  const [selectedTenant, setSelectedTenant] = useState('acme-corp');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications] = useState([
    { id: 1, type: 'warning', message: 'Verificación de cumplimiento SIFEN requerida', time: 'hace 5 min' },
    { id: 2, type: 'success', message: 'Reporte mensual generado', time: 'hace 1 hora' },
    { id: 3, type: 'error', message: 'Falló el procesamiento de pago', time: 'hace 2 horas' }
  ]);

  const tenantOptions = [
    { value: 'acme-corp', label: 'ACME Corporation' },
    { value: 'tech-solutions', label: 'Tech Solutions Ltd' },
    { value: 'global-retail', label: 'Global Retail Inc' },
    { value: 'finance-pro', label: 'Finance Pro SA' }
  ];

  const handleTenantChange = (value) => {
    setSelectedTenant(value);
    // Trigger tenant context update and dashboard refresh
  };

  const handleLogout = () => {
    // Handle logout logic
    console.log('Cerrando sesión...');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-elevated ${className}`}>
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Section - Logo and Sidebar Toggle */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="lg:hidden"
          >
            <Icon name="Menu" size={20} />
          </Button>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
              <Icon name="BarChart3" size={20} color="white" />
            </div>
            <h1 className="text-lg font-semibold text-foreground hidden sm:block">
              SaaS Analytics Hub
            </h1>
          </div>
        </div>

        {/* Center Section - Tenant Switcher */}
        <div className="flex-1 max-w-xs mx-6 hidden md:block">
          <Select
            options={tenantOptions}
            value={selectedTenant}
            onChange={handleTenantChange}
            placeholder="Seleccionar inquilino..."
            className="w-full"
          />
        </div>

        {/* Right Section - Notifications and User Menu */}
        <div className="flex items-center space-x-3">
          {/* Notifications */}
          <div className="relative">
            <Button variant="ghost" size="icon" className="relative">
              <Icon name="Bell" size={20} />
              {notifications?.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-error text-error-foreground text-xs rounded-full flex items-center justify-center">
                  {notifications?.length}
                </span>
              )}
            </Button>
          </div>

          {/* User Profile Menu */}
          <div className="relative">
            <Button
              variant="ghost"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 px-3"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Icon name="User" size={16} color="white" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium text-foreground">Usuario Administrador</div>
                <div className="text-xs text-muted-foreground">Administrador de Plataforma</div>
              </div>
              <Icon name="ChevronDown" size={16} className="hidden sm:block" />
            </Button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-popover border border-border rounded-lg shadow-neumorphic-elevated z-dropdown">
                <div className="p-3 border-b border-border">
                  <div className="text-sm font-medium text-popover-foreground">Usuario Administrador</div>
                  <div className="text-xs text-muted-foreground">admin@saasanalytics.com</div>
                  <div className="text-xs text-muted-foreground mt-1">Administrador de Plataforma</div>
                </div>
                
                <div className="py-2">
                  <button className="w-full px-3 py-2 text-left text-sm text-popover-foreground hover:bg-muted flex items-center space-x-2 transition-colors">
                    <Icon name="User" size={16} />
                    <span>Configuración de Perfil</span>
                  </button>
                  <button className="w-full px-3 py-2 text-left text-sm text-popover-foreground hover:bg-muted flex items-center space-x-2 transition-colors">
                    <Icon name="Settings" size={16} />
                    <span>Configuración de Cuenta</span>
                  </button>
                  <button className="w-full px-3 py-2 text-left text-sm text-popover-foreground hover:bg-muted flex items-center space-x-2 transition-colors">
                    <Icon name="HelpCircle" size={16} />
                    <span>Ayuda y Soporte</span>
                  </button>
                </div>
                
                <div className="border-t border-border py-2">
                  <button 
                    onClick={handleLogout}
                    className="w-full px-3 py-2 text-left text-sm text-error hover:bg-muted flex items-center space-x-2 transition-colors"
                  >
                    <Icon name="LogOut" size={16} />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Mobile Tenant Switcher */}
      <div className="md:hidden px-6 py-3 border-t border-border bg-muted/50">
        <Select
          options={tenantOptions}
          value={selectedTenant}
          onChange={handleTenantChange}
          placeholder="Seleccionar inquilino..."
          className="w-full"
        />
      </div>
    </header>
  );
};

export default Header;