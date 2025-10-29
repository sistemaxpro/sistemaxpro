import React, { useState, useEffect } from 'react';
import { 
  ArrowsRightLeftIcon,
  CodeBracketIcon,
  EyeIcon,
  PlusIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  TableCellsIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import dataMigrationService from '../../services/dataMigrationService';

const FieldMappingTransformation = () => {
  const { user } = useAuth();
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [fieldMappings, setFieldMappings] = useState([]);
  const [sourceSchema, setSourceSchema] = useState([]);
  const [targetSchema, setTargetSchema] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [validationResults, setValidationResults] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [mappingFilter, setMappingFilter] = useState('all');
  const [showAddMapping, setShowAddMapping] = useState(false);
  const [newMapping, setNewMapping] = useState({
    source_field_name: '',
    source_field_type: '',
    target_field_name: '',
    target_field_type: '',
    mapping_type: 'direct',
    transformation_rule: '',
    is_required: false,
    default_value: ''
  });

  // Sample data for demonstration
  const sampleSourceSchema = [
    { name: 'customer_name', type: 'VARCHAR(255)', sample: 'John Doe', nullable: false },
    { name: 'email_addr', type: 'VARCHAR(100)', sample: 'john.doe@example.com', nullable: false },
    { name: 'phone_number', type: 'VARCHAR(20)', sample: '+1-555-0123', nullable: true },
    { name: 'address_line1', type: 'TEXT', sample: '123 Main Street', nullable: true },
    { name: 'city_name', type: 'VARCHAR(50)', sample: 'Springfield', nullable: true },
    { name: 'registration_date', type: 'DATETIME', sample: '2024-01-15 10:30:00', nullable: false },
    { name: 'status_code', type: 'INT', sample: '1', nullable: false }
  ];

  const sampleTargetSchema = [
    { name: 'full_name', type: 'TEXT', required: true },
    { name: 'email', type: 'TEXT', required: true },
    { name: 'phone', type: 'TEXT', required: false },
    { name: 'street_address', type: 'TEXT', required: false },
    { name: 'city', type: 'TEXT', required: false },
    { name: 'created_at', type: 'TIMESTAMPTZ', required: true },
    { name: 'is_active', type: 'BOOLEAN', required: true }
  ];

  // Load migration projects
  const loadProjects = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const { data: projectsData, error } = await dataMigrationService?.getAllMigrationProjects(user?.id);
      if (error) {
        console.error('Error loading projects:', error);
        return;
      }

      setProjects(projectsData || []);
      if (projectsData?.length > 0 && !selectedProject) {
        setSelectedProject(projectsData?.[0]);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load field mappings for selected project
  const loadFieldMappings = async (projectId) => {
    if (!projectId) return;
    
    setMappingLoading(true);
    try {
      const { data: mappingsData, error } = await dataMigrationService?.getFieldMappings(projectId);
      if (error) {
        console.error('Error loading field mappings:', error);
        return;
      }

      setFieldMappings(mappingsData || []);
      
      // Set sample schemas
      setSourceSchema(sampleSourceSchema);
      setTargetSchema(sampleTargetSchema);
    } catch (error) {
      console.error('Error loading field mappings:', error);
    } finally {
      setMappingLoading(false);
    }
  };

  // Handle project selection
  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    loadFieldMappings(project?.id);
  };

  // Add new field mapping
  const handleAddMapping = async () => {
    if (!selectedProject?.id || !newMapping?.source_field_name || !newMapping?.target_field_name) {
      return;
    }

    try {
      const { data, error } = await dataMigrationService?.createFieldMapping({
        ...newMapping,
        migration_project_id: selectedProject?.id
      });

      if (!error) {
        setFieldMappings([...fieldMappings, data]);
        setNewMapping({
          source_field_name: '',
          source_field_type: '',
          target_field_name: '',
          target_field_type: '',
          mapping_type: 'direct',
          transformation_rule: '',
          is_required: false,
          default_value: ''
        });
        setShowAddMapping(false);
      }
    } catch (error) {
      console.error('Error adding field mapping:', error);
    }
  };

  // Delete field mapping
  const handleDeleteMapping = async (mappingId) => {
    if (!window.confirm('Are you sure you want to delete this field mapping?')) {
      return;
    }

    try {
      const { error } = await dataMigrationService?.deleteFieldMapping(mappingId);
      if (!error) {
        setFieldMappings(fieldMappings?.filter(m => m?.id !== mappingId));
      }
    } catch (error) {
      console.error('Error deleting field mapping:', error);
    }
  };

  // Validate mapping
  const validateMapping = async (mappingId) => {
    try {
      const { data, error } = await dataMigrationService?.validateFieldMapping(mappingId);
      if (!error) {
        setValidationResults({
          ...validationResults,
          [mappingId]: data
        });
      }
    } catch (error) {
      console.error('Error validating mapping:', error);
    }
  };

  // Generate preview
  const generatePreview = () => {
    const preview = sampleSourceSchema?.slice(0, 3)?.map(sourceField => {
      const mapping = fieldMappings?.find(m => m?.source_field_name === sourceField?.name);
      if (!mapping) return null;

      let transformedValue = sourceField?.sample;
      
      // Apply transformation rules
      if (mapping?.mapping_type === 'transformation' && mapping?.transformation_rule) {
        if (mapping?.transformation_rule?.includes('LOWER')) {
          transformedValue = sourceField?.sample?.toLowerCase();
        }
        if (mapping?.transformation_rule?.includes('UPPER')) {
          transformedValue = sourceField?.sample?.replace(/[^0-9+]/g, '');
        }
      }

      return {
        sourceField: sourceField?.name,
        sourceValue: sourceField?.sample,
        targetField: mapping?.target_field_name,
        transformedValue,
        mappingType: mapping?.mapping_type
      };
    })?.filter(Boolean);

    setPreviewData(preview);
    setShowPreview(true);
  };

  const getMappingTypeColor = (type) => {
    switch (type) {
      case 'direct':
        return 'bg-blue-100 text-blue-800';
      case 'transformation':
        return 'bg-purple-100 text-purple-800';
      case 'conditional':
        return 'bg-yellow-100 text-yellow-800';
      case 'calculated':
        return 'bg-green-100 text-green-800';
      case 'static':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMappingTypeIcon = (type) => {
    switch (type) {
      case 'direct':
        return <ArrowRightIcon className="h-4 w-4" />;
      case 'transformation':
        return <CodeBracketIcon className="h-4 w-4" />;
      case 'conditional':
        return <FunnelIcon className="h-4 w-4" />;
      case 'calculated':
        return <Cog6ToothIcon className="h-4 w-4" />;
      case 'static':
        return <DocumentTextIcon className="h-4 w-4" />;
      default:
        return <ArrowRightIcon className="h-4 w-4" />;
    }
  };

  // Filter mappings
  const filteredMappings = fieldMappings?.filter(mapping => {
    const matchesSearch = !searchQuery || 
      mapping?.source_field_name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      mapping?.target_field_name?.toLowerCase()?.includes(searchQuery?.toLowerCase());
    
    const matchesFilter = mappingFilter === 'all' || mapping?.mapping_type === mappingFilter;
    
    return matchesSearch && matchesFilter;
  });

  // Effects
  useEffect(() => {
    loadProjects();
  }, [user?.id]);

  useEffect(() => {
    if (selectedProject?.id) {
      loadFieldMappings(selectedProject?.id);
    }
  }, [selectedProject?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-96 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <ArrowsRightLeftIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Field Mapping & Transformation
                </h1>
                <p className="text-gray-600">
                  Configure data mapping and transformation rules for migration projects
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={generatePreview}
                disabled={!selectedProject || fieldMappings?.length === 0}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:border-gray-400 text-gray-700 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <EyeIcon className="h-5 w-5" />
                <span>Preview</span>
              </button>
              <button
                onClick={() => setShowAddMapping(true)}
                disabled={!selectedProject}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Add Mapping</span>
              </button>
            </div>
          </div>

          {/* Project Selector */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Migration Project
            </label>
            <select
              value={selectedProject?.id || ''}
              onChange={(e) => {
                const project = projects?.find(p => p?.id === e?.target?.value);
                handleProjectSelect(project);
              }}
              className="max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Choose a project...</option>
              {projects?.map(project => (
                <option key={project?.id} value={project?.id}>
                  {project?.name} ({project?.source_system})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {selectedProject ? (
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Project Info */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{selectedProject?.name}</h2>
                <p className="text-gray-600">{selectedProject?.description}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{fieldMappings?.length}</div>
                  <div className="text-sm text-gray-500">Field Mappings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{sourceSchema?.length}</div>
                  <div className="text-sm text-gray-500">Source Fields</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{targetSchema?.length}</div>
                  <div className="text-sm text-gray-500">Target Fields</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Source Schema Panel */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <TableCellsIcon className="h-5 w-5 mr-2 text-blue-600" />
                    Source Schema
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedProject?.source_system?.toUpperCase()} System Fields
                  </p>
                </div>
                <div className="p-6 max-h-96 overflow-y-auto">
                  <div className="space-y-3">
                    {sourceSchema?.map((field, index) => (
                      <div key={index} className="p-3 border border-gray-200 rounded-lg hover:border-blue-300">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-gray-900">{field?.name}</div>
                          {!field?.nullable && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Required</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">{field?.type}</div>
                        {field?.sample && (
                          <div className="text-xs text-gray-500 mt-2 p-2 bg-gray-50 rounded">
                            Sample: {field?.sample}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Field Mappings */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <ArrowsRightLeftIcon className="h-5 w-5 mr-2 text-purple-600" />
                      Field Mappings
                    </h3>
                  </div>
                  
                  {/* Search and Filter */}
                  <div className="mt-4 flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search mappings..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e?.target?.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <select
                      value={mappingFilter}
                      onChange={(e) => setMappingFilter(e?.target?.value)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="all">All Types</option>
                      <option value="direct">Direct</option>
                      <option value="transformation">Transformation</option>
                      <option value="conditional">Conditional</option>
                      <option value="calculated">Calculated</option>
                      <option value="static">Static</option>
                    </select>
                  </div>
                </div>
                
                <div className="p-6 max-h-96 overflow-y-auto">
                  {mappingLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                      <p className="text-sm text-gray-500 mt-2">Loading mappings...</p>
                    </div>
                  ) : filteredMappings?.length > 0 ? (
                    <div className="space-y-3">
                      {filteredMappings?.map((mapping) => (
                        <div key={mapping?.id} className="p-4 border border-gray-200 rounded-lg hover:border-purple-300">
                          <div className="flex items-center justify-between mb-2">
                            <div className={`flex items-center space-x-2 px-2 py-1 rounded-full text-xs font-medium ${getMappingTypeColor(mapping?.mapping_type)}`}>
                              {getMappingTypeIcon(mapping?.mapping_type)}
                              <span>{mapping?.mapping_type}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => validateMapping(mapping?.id)}
                                className="text-gray-400 hover:text-purple-600"
                              >
                                <CheckCircleIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteMapping(mapping?.id)}
                                className="text-gray-400 hover:text-red-600"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="text-sm space-y-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-blue-600">{mapping?.source_field_name}</span>
                              <ArrowRightIcon className="h-3 w-3 text-gray-400" />
                              <span className="font-medium text-green-600">{mapping?.target_field_name}</span>
                            </div>
                            
                            {mapping?.transformation_rule && (
                              <div className="p-2 bg-gray-50 rounded text-xs font-mono">
                                {mapping?.transformation_rule}
                              </div>
                            )}
                            
                            {mapping?.is_required && (
                              <span className="inline-block text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                Required
                              </span>
                            )}
                          </div>
                          
                          {/* Validation Results */}
                          {validationResults?.[mapping?.id] && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              {validationResults?.[mapping?.id]?.errors?.length > 0 && (
                                <div className="text-xs text-red-600 space-y-1">
                                  {validationResults?.[mapping?.id]?.errors?.map((error, idx) => (
                                    <div key={idx} className="flex items-center space-x-1">
                                      <ExclamationTriangleIcon className="h-3 w-3" />
                                      <span>{error}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {validationResults?.[mapping?.id]?.warnings?.length > 0 && (
                                <div className="text-xs text-yellow-600 space-y-1">
                                  {validationResults?.[mapping?.id]?.warnings?.map((warning, idx) => (
                                    <div key={idx} className="flex items-center space-x-1">
                                      <ExclamationTriangleIcon className="h-3 w-3" />
                                      <span>{warning}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ArrowsRightLeftIcon className="mx-auto h-8 w-8 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No mappings</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Start by adding field mappings for this project.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Target Schema Panel */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <TableCellsIcon className="h-5 w-5 mr-2 text-green-600" />
                    Target Schema
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Destination System Fields
                  </p>
                </div>
                <div className="p-6 max-h-96 overflow-y-auto">
                  <div className="space-y-3">
                    {targetSchema?.map((field, index) => {
                      const isMapped = fieldMappings?.some(m => m?.target_field_name === field?.name);
                      return (
                        <div key={index} className={`p-3 border rounded-lg ${isMapped ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}>
                          <div className="flex items-center justify-between">
                            <div className="font-medium text-gray-900">{field?.name}</div>
                            <div className="flex items-center space-x-2">
                              {field?.required && (
                                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Required</span>
                              )}
                              {isMapped && (
                                <CheckCircleIcon className="h-4 w-4 text-green-500" />
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">{field?.type}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Templates and Documentation */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BookOpenIcon className="h-5 w-5 mr-2 text-indigo-600" />
                Mapping Templates
              </h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50">
                  <div className="font-medium text-gray-900">Standard Customer Mapping</div>
                  <div className="text-sm text-gray-600">Common customer fields with email validation</div>
                </button>
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50">
                  <div className="font-medium text-gray-900">Product Catalog Mapping</div>
                  <div className="text-sm text-gray-600">Product data with category transformations</div>
                </button>
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50">
                  <div className="font-medium text-gray-900">Financial Data Mapping</div>
                  <div className="text-sm text-gray-600">Accounting records with currency conversion</div>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Transformation Functions
              </h3>
              <div className="text-sm text-gray-600 space-y-2">
                <div><code className="bg-gray-100 px-2 py-1 rounded">LOWER(value)</code> - Convert to lowercase</div>
                <div><code className="bg-gray-100 px-2 py-1 rounded">UPPER(value)</code> - Convert to uppercase</div>
                <div><code className="bg-gray-100 px-2 py-1 rounded">TRIM(value)</code> - Remove whitespace</div>
                <div><code className="bg-gray-100 px-2 py-1 rounded">REGEXP_REPLACE(value, pattern, replacement)</code> - Pattern replacement</div>
                <div><code className="bg-gray-100 px-2 py-1 rounded">COALESCE(value, default)</code> - Default value if null</div>
                <div><code className="bg-gray-100 px-2 py-1 rounded">CONCAT(value1, value2)</code> - Concatenate values</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <ArrowsRightLeftIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No Project Selected</h3>
            <p className="mt-1 text-sm text-gray-500">
              Please select a migration project to configure field mappings.
            </p>
          </div>
        </div>
      )}
      {/* Add Mapping Modal */}
      {showAddMapping && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add Field Mapping</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Source Field</label>
                  <select
                    value={newMapping?.source_field_name}
                    onChange={(e) => {
                      const sourceField = sourceSchema?.find(f => f?.name === e?.target?.value);
                      setNewMapping({
                        ...newMapping,
                        source_field_name: e?.target?.value,
                        source_field_type: sourceField?.type || ''
                      });
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="">Select source field...</option>
                    {sourceSchema?.map(field => (
                      <option key={field?.name} value={field?.name}>
                        {field?.name} ({field?.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Target Field</label>
                  <select
                    value={newMapping?.target_field_name}
                    onChange={(e) => {
                      const targetField = targetSchema?.find(f => f?.name === e?.target?.value);
                      setNewMapping({
                        ...newMapping,
                        target_field_name: e?.target?.value,
                        target_field_type: targetField?.type || '',
                        is_required: targetField?.required || false
                      });
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="">Select target field...</option>
                    {targetSchema?.map(field => (
                      <option key={field?.name} value={field?.name}>
                        {field?.name} ({field?.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Mapping Type</label>
                  <select
                    value={newMapping?.mapping_type}
                    onChange={(e) => setNewMapping({...newMapping, mapping_type: e?.target?.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="direct">Direct</option>
                    <option value="transformation">Transformation</option>
                    <option value="conditional">Conditional</option>
                    <option value="calculated">Calculated</option>
                    <option value="static">Static</option>
                  </select>
                </div>

                {newMapping?.mapping_type === 'transformation' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Transformation Rule</label>
                    <input
                      type="text"
                      value={newMapping?.transformation_rule}
                      onChange={(e) => setNewMapping({...newMapping, transformation_rule: e?.target?.value})}
                      placeholder="e.g., LOWER(TRIM(value))"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddMapping(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMapping}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Add Mapping
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-4/5 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Transformation Preview</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Source Field
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Original Value
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transformation
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Target Field
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transformed Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {previewData?.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                          {item?.sourceField}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item?.sourceValue}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getMappingTypeColor(item?.mappingType)}`}>
                            {item?.mappingType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                          {item?.targetField}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item?.transformedValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldMappingTransformation;