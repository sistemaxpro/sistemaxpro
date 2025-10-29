import React, { useState, useEffect } from 'react';
import { PaintBrushIcon, CogIcon, DocumentTextIcon, SwatchIcon, EyeIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import tenantService from '../../services/tenantService';

const TenantConfigurationPageBuilder = () => {
  const { user } = useAuth();
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('branding');
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  
  // Branding configuration state
  const [brandingConfig, setBrandingConfig] = useState({
    logo: null,
    colors: {
      primary: '#3b82f6',
      secondary: '#64748b',
      accent: '#f59e0b',
      background: '#ffffff',
      text: '#1f2937'
    },
    theme: 'professional',
    customCSS: ''
  });

  // Page builder state
  const [pageComponents, setPageComponents] = useState([]);
  const [availableComponents] = useState([
    { type: 'header', name: 'Header', icon: '📄' },
    { type: 'hero', name: 'Hero Section', icon: '🎯' },
    { type: 'text', name: 'Text Block', icon: '📝' },
    { type: 'image', name: 'Image', icon: '🖼️' },
    { type: 'button', name: 'Button', icon: '🔘' },
    { type: 'form', name: 'Contact Form', icon: '📋' },
    { type: 'features', name: 'Features Grid', icon: '⚡' },
    { type: 'testimonials', name: 'Testimonials', icon: '💬' },
    { type: 'footer', name: 'Footer', icon: '👇' }
  ]);

  // Load tenants
  const loadTenants = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await tenantService?.getUserTenants(user?.id);
      if (!error && data?.length > 0) {
        setTenants(data);
        setSelectedTenant(data?.[0]); // Select first tenant by default
      }
    } catch (error) {
      console.error('Error loading tenants:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load tenant pages
  const loadTenantPages = async (tenantId) => {
    if (!tenantId) return;
    
    try {
      const { data, error } = await tenantService?.getTenantPages(tenantId);
      if (!error) {
        setPages(data || []);
        if (data?.length > 0) {
          setSelectedPage(data?.[0]);
          setPageComponents(data?.[0]?.page_content?.sections || []);
        }
      }
    } catch (error) {
      console.error('Error loading pages:', error);
    }
  };

  // Load tenant branding
  const loadTenantBranding = async (tenantId) => {
    if (!tenantId) return;
    
    try {
      const { data, error } = await tenantService?.getTenant(tenantId);
      if (!error && data?.branding_config) {
        setBrandingConfig(prev => ({
          ...prev,
          ...data?.branding_config
        }));
      }
    } catch (error) {
      console.error('Error loading branding:', error);
    }
  };

  // Save branding configuration
  const saveBrandingConfig = async () => {
    if (!selectedTenant?.id) return;
    
    try {
      const { error } = await tenantService?.updateTenant(selectedTenant?.id, {
        branding_config: brandingConfig
      });
      
      if (!error) {
        // Show success message
        console.log('Branding configuration saved successfully');
      }
    } catch (error) {
      console.error('Error saving branding:', error);
    }
  };

  // Add component to page
  const addComponent = (componentType) => {
    const newComponent = {
      id: Date.now(),
      type: componentType,
      content: getDefaultContent(componentType),
      settings: getDefaultSettings(componentType)
    };
    
    setPageComponents(prev => [...prev, newComponent]);
  };

  // Get default content for component type
  const getDefaultContent = (type) => {
    const defaults = {
      header: { title: 'Header Title', subtitle: 'Subtitle' },
      hero: { title: 'Welcome to Our Platform', subtitle: 'Built with advanced SaaS capabilities', buttonText: 'Get Started' },
      text: { content: 'Enter your text content here...' },
      image: { src: '', alt: 'Image description' },
      button: { text: 'Click Me', url: '#' },
      form: { fields: ['name', 'email', 'message'] },
      features: { items: [{ title: 'Feature 1', description: 'Description' }] },
      testimonials: { items: [{ name: 'Customer', text: 'Great service!' }] },
      footer: { text: '© 2024 Your Company. All rights reserved.' }
    };
    
    return defaults?.[type] || {};
  };

  // Get default settings for component type
  const getDefaultSettings = (type) => {
    return {
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      padding: 'medium',
      alignment: 'left'
    };
  };

  // Update component content
  const updateComponent = (componentId, field, value) => {
    setPageComponents(prev =>
      prev?.map(comp =>
        comp?.id === componentId
          ? { ...comp, content: { ...comp?.content, [field]: value } }
          : comp
      )
    );
  };

  // Move component up/down
  const moveComponent = (index, direction) => {
    const newComponents = [...pageComponents];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex >= 0 && targetIndex < newComponents?.length) {
      [newComponents[index], newComponents[targetIndex]] = [newComponents?.[targetIndex], newComponents?.[index]];
      setPageComponents(newComponents);
    }
  };

  // Remove component
  const removeComponent = (componentId) => {
    setPageComponents(prev => prev?.filter(comp => comp?.id !== componentId));
  };

  // Save page
  const savePage = async () => {
    if (!selectedTenant?.id || !selectedPage) return;
    
    try {
      const pageContent = {
        sections: pageComponents
      };
      
      const { error } = await tenantService?.updateTenantPage(selectedPage?.id, {
        page_content: pageContent
      });
      
      if (!error) {
        console.log('Page saved successfully');
      }
    } catch (error) {
      console.error('Error saving page:', error);
    }
  };

  // Effects
  useEffect(() => {
    loadTenants();
  }, [user?.id]);

  useEffect(() => {
    if (selectedTenant?.id) {
      loadTenantPages(selectedTenant?.id);
      loadTenantBranding(selectedTenant?.id);
    }
  }, [selectedTenant?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  // Render branding tab
  const renderBrandingTab = () => (
    <div className="space-y-6">
      {/* Logo Upload */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Logo Configuration</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <SwatchIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">Upload your company logo</p>
          <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
            Choose File
          </button>
        </div>
      </div>

      {/* Color Configuration */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Color Scheme</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={brandingConfig?.colors?.primary}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, primary: e?.target?.value }
                }))}
                className="w-12 h-10 border border-gray-300 rounded"
              />
              <input
                type="text"
                value={brandingConfig?.colors?.primary}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, primary: e?.target?.value }
                }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={brandingConfig?.colors?.secondary}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, secondary: e?.target?.value }
                }))}
                className="w-12 h-10 border border-gray-300 rounded"
              />
              <input
                type="text"
                value={brandingConfig?.colors?.secondary}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, secondary: e?.target?.value }
                }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={brandingConfig?.colors?.accent}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, accent: e?.target?.value }
                }))}
                className="w-12 h-10 border border-gray-300 rounded"
              />
              <input
                type="text"
                value={brandingConfig?.colors?.accent}
                onChange={(e) => setBrandingConfig(prev => ({
                  ...prev,
                  colors: { ...prev?.colors, accent: e?.target?.value }
                }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
          <select
            value={brandingConfig?.theme}
            onChange={(e) => setBrandingConfig(prev => ({ ...prev, theme: e?.target?.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="default">Default</option>
            <option value="professional">Professional</option>
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
          </select>
        </div>

        <div className="mt-6">
          <button
            onClick={saveBrandingConfig}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Save Branding Configuration
          </button>
        </div>
      </div>

      {/* Custom CSS */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Custom CSS</h3>
        <textarea
          value={brandingConfig?.customCSS}
          onChange={(e) => setBrandingConfig(prev => ({ ...prev, customCSS: e?.target?.value }))}
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
          placeholder="/* Add your custom CSS here */"
        />
      </div>
    </div>
  );

  // Render page builder tab
  const renderPageBuilderTab = () => (
    <div className="grid grid-cols-12 gap-6">
      {/* Component Library */}
      <div className="col-span-3 bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Components</h3>
        <div className="space-y-2">
          {availableComponents?.map(component => (
            <button
              key={component?.type}
              onClick={() => addComponent(component?.type)}
              className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg border border-gray-200"
            >
              <span className="text-lg">{component?.icon}</span>
              <span className="text-sm font-medium">{component?.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Page Canvas */}
      <div className="col-span-6 bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">
            {selectedPage?.page_name || 'Untitled Page'}
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              <EyeIcon className="h-4 w-4" />
              <span>{previewMode ? 'Edit' : 'Preview'}</span>
            </button>
            <button
              onClick={savePage}
              className="flex items-center space-x-2 px-3 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg"
            >
              <CheckIcon className="h-4 w-4" />
              <span>Save</span>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4 min-h-96">
          {pageComponents?.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2">No components added yet</p>
              <p className="text-sm">Drag components from the library to start building</p>
            </div>
          ) : (
            pageComponents?.map((component, index) => (
              <div
                key={component?.id}
                className="border border-gray-200 rounded-lg p-4 relative group"
              >
                {!previewMode && (
                  <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => moveComponent(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    >
                      <ArrowUpIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => moveComponent(index, 'down')}
                      disabled={index === pageComponents?.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    >
                      <ArrowDownIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => removeComponent(component?.id)}
                      className="p-1 text-red-400 hover:text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Component Content Based on Type */}
                {component?.type === 'hero' && (
                  <div className="text-center py-8">
                    {previewMode ? (
                      <>
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                          {component?.content?.title}
                        </h1>
                        <p className="text-xl text-gray-600 mb-6">
                          {component?.content?.subtitle}
                        </p>
                        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg">
                          {component?.content?.buttonText}
                        </button>
                      </>
                    ) : (
                      <div className="space-y-4">
                        <input
                          type="text"
                          value={component?.content?.title}
                          onChange={(e) => updateComponent(component?.id, 'title', e?.target?.value)}
                          className="w-full text-4xl font-bold text-center border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Hero Title"
                        />
                        <input
                          type="text"
                          value={component?.content?.subtitle}
                          onChange={(e) => updateComponent(component?.id, 'subtitle', e?.target?.value)}
                          className="w-full text-xl text-center border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Hero Subtitle"
                        />
                        <input
                          type="text"
                          value={component?.content?.buttonText}
                          onChange={(e) => updateComponent(component?.id, 'buttonText', e?.target?.value)}
                          className="w-full text-center border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Button Text"
                        />
                      </div>
                    )}
                  </div>
                )}

                {component?.type === 'text' && (
                  <div>
                    {previewMode ? (
                      <p className="text-gray-700">{component?.content?.content}</p>
                    ) : (
                      <textarea
                        value={component?.content?.content}
                        onChange={(e) => updateComponent(component?.id, 'content', e?.target?.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={4}
                        placeholder="Enter text content..."
                      />
                    )}
                  </div>
                )}

                {/* Add more component types as needed */}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Properties Panel */}
      <div className="col-span-3 bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Properties</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Page Name</label>
            <input
              type="text"
              value={selectedPage?.page_name || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Page name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Page Slug</label>
            <input
              type="text"
              value={selectedPage?.page_slug || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="page-slug"
            />
          </div>
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedPage?.is_published || false}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Published</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <PaintBrushIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Tenant Configuration & Page Builder
                </h1>
                <p className="text-gray-600">
                  Customize branding and build pages for {selectedTenant?.name}
                </p>
              </div>
            </div>

            {/* Tenant Selector */}
            <div className="flex items-center space-x-4">
              <select
                value={selectedTenant?.id || ''}
                onChange={(e) => {
                  const tenant = tenants?.find(t => t?.id === e?.target?.value);
                  setSelectedTenant(tenant);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {tenants?.map(tenant => (
                  <option key={tenant?.id} value={tenant?.id}>
                    {tenant?.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-6 border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('branding')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'branding' ?'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <PaintBrushIcon className="inline h-5 w-5 mr-2" />
                Branding
              </button>
              <button
                onClick={() => setActiveTab('pages')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'pages' ?'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <DocumentTextIcon className="inline h-5 w-5 mr-2" />
                Page Builder
              </button>
              <button
                onClick={() => setActiveTab('features')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'features' ?'border-blue-500 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <CogIcon className="inline h-5 w-5 mr-2" />
                Features
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'branding' && renderBrandingTab()}
        {activeTab === 'pages' && renderPageBuilderTab()}
        {activeTab === 'features' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Feature Permissions</h3>
            <p className="text-gray-600">Feature permissions management will be implemented here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantConfigurationPageBuilder;