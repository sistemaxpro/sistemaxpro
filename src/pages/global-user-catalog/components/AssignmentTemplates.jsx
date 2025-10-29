import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Users, 
  Building2, 
  Shield,
  Copy,
  Edit,
  Trash2
} from 'lucide-react';
import Icon from '../../../components/AppIcon';


const assignmentTemplates = [
  {
    id: 'admin-template',
    name: 'Platform Admin',
    description: 'Full platform access with all permissions',
    icon: Shield,
    color: 'purple',
    assignments: [
      { tenant: 'All Tenants', role: 'admin', permissions: ['full_access'] }
    ],
    userCount: 3
  },
  {
    id: 'manager-template', 
    name: 'Multi-Tenant Manager',
    description: 'Manager access to specific tenant group',
    icon: Building2,
    color: 'blue',
    assignments: [
      { tenant: 'Enterprise Corp', role: 'manager', permissions: ['manage_users', 'analytics'] },
      { tenant: 'Startup LLC', role: 'manager', permissions: ['manage_users'] }
    ],
    userCount: 8
  },
  {
    id: 'support-template',
    name: 'Support Agent',
    description: 'Read-only access for customer support',
    icon: Users,
    color: 'green',
    assignments: [
      { tenant: 'All Tenants', role: 'member', permissions: ['read_only', 'support_tools'] }
    ],
    userCount: 12
  }
];

const TemplateCard = ({ 
  template, 
  onApply, 
  onEdit, 
  onDelete, 
  onDuplicate 
}) => {
  const [showActions, setShowActions] = useState(false);
  const Icon = template?.icon;

  const colorClasses = {
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200'
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg border ${colorClasses?.[template?.color]}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">
              {template?.name}
            </h3>
            <p className="text-xs text-gray-500">
              {template?.userCount} users assigned
            </p>
          </div>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowActions(!showActions)}
            className="text-gray-400 hover:text-gray-600 p-1 rounded"
          >
            <Plus className="h-4 w-4" />
          </button>
          
          {showActions && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-10">
              <button
                onClick={() => {
                  onApply?.(template);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <Users className="h-4 w-4 mr-2" />
                Apply to Users
              </button>
              <button
                onClick={() => {
                  onDuplicate?.(template);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </button>
              <button
                onClick={() => {
                  onEdit?.(template);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Template
              </button>
              <button
                onClick={() => {
                  onDelete?.(template);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-600 mb-3">
        {template?.description}
      </p>
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-gray-700">Assignments:</h4>
        {template?.assignments?.map((assignment, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <span className="text-gray-600">{assignment?.tenant}</span>
            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
              {assignment?.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function AssignmentTemplates({
  onApplyTemplate,
  onEditTemplate,
  onCreateTemplate
}) {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleApplyTemplate = (template) => {
    console.log('Applying template:', template);
    onApplyTemplate?.(template);
  };

  const handleEditTemplate = (template) => {
    console.log('Editing template:', template);
    onEditTemplate?.(template);
  };

  const handleDeleteTemplate = (template) => {
    if (confirm(`Are you sure you want to delete the "${template?.name}" template?`)) {
      console.log('Deleting template:', template);
    }
  };

  const handleDuplicateTemplate = (template) => {
    const duplicated = {
      ...template,
      id: `${template?.id}-copy`,
      name: `${template?.name} (Copy)`,
      userCount: 0
    };
    console.log('Duplicating template:', duplicated);
  };

  const handleCreateNew = () => {
    setShowCreateForm(true);
    onCreateTemplate?.();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-gray-400" />
            <h2 className="text-sm font-medium text-gray-900">
              Assignment Templates
            </h2>
          </div>
          <button
            onClick={handleCreateNew}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            + New Template
          </button>
        </div>
      </div>
      <div className="p-4">
        <div className="space-y-4">
          {assignmentTemplates?.map((template) => (
            <TemplateCard
              key={template?.id}
              template={template}
              onApply={handleApplyTemplate}
              onEdit={handleEditTemplate}
              onDelete={handleDeleteTemplate}
              onDuplicate={handleDuplicateTemplate}
            />
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="text-xs font-medium text-blue-900 mb-2">
            Quick Assignment
          </h4>
          <p className="text-xs text-blue-700">
            Templates speed up user provisioning by applying pre-configured 
            role and permission sets across multiple tenants.
          </p>
        </div>
      </div>
    </div>
  );
}