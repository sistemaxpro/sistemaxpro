import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Shield, 
  Users, 
  Crown,
  Edit,
  Plus,
  Trash2,
  MoreVertical
} from 'lucide-react';
import Icon from '../../../components/AppIcon';


const roleHierarchy = [
  {
    id: 'platform-admin',
    name: 'Platform Administrator',
    level: 1,
    icon: Crown,
    color: 'purple',
    userCount: 3,
    description: 'Complete platform control and oversight',
    permissions: ['ALL_PERMISSIONS'],
    children: []
  },
  {
    id: 'tenant-admin',
    name: 'Tenant Administrator', 
    level: 2,
    icon: Shield,
    color: 'blue',
    userCount: 12,
    description: 'Full tenant management and configuration',
    permissions: ['TENANT_MANAGEMENT', 'USER_MANAGEMENT', 'BILLING_ACCESS'],
    children: [
      {
        id: 'tenant-manager',
        name: 'Tenant Manager',
        level: 3,
        icon: Users,
        color: 'green',
        userCount: 28,
        description: 'Day-to-day tenant operations',
        permissions: ['USER_INVITE', 'ANALYTICS_VIEW', 'SUPPORT_ACCESS'],
        children: [
          {
            id: 'support-agent',
            name: 'Support Agent',
            level: 4,
            icon: Users,
            color: 'yellow',
            userCount: 15,
            description: 'Customer support and assistance',
            permissions: ['READ_ONLY', 'SUPPORT_TOOLS'],
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'member',
    name: 'Member',
    level: 2,
    icon: Users,
    color: 'gray',
    userCount: 156,
    description: 'Standard user with basic access',
    permissions: ['PROFILE_EDIT', 'BASIC_FEATURES'],
    children: []
  }
];

const RoleNode = ({ 
  role, 
  level = 0, 
  selectedRole, 
  onRoleSelect, 
  onRoleEdit, 
  onRoleDelete,
  onAddSubRole 
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showActions, setShowActions] = useState(false);
  const Icon = role?.icon;
  
  const colorClasses = {
    purple: 'bg-purple-100 text-purple-600 border-purple-300',
    blue: 'bg-blue-100 text-blue-600 border-blue-300',
    green: 'bg-green-100 text-green-600 border-green-300',
    yellow: 'bg-yellow-100 text-yellow-600 border-yellow-300',
    gray: 'bg-gray-100 text-gray-600 border-gray-300'
  };

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const handleSelect = () => {
    onRoleSelect?.(role);
  };

  return (
    <div className={`ml-${level * 4}`}>
      <div 
        className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all cursor-pointer ${
          selectedRole?.id === role?.id 
            ? 'border-purple-500 bg-purple-50' :'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }`}
        onClick={handleSelect}
      >
        <div className="flex items-center space-x-3">
          {role?.children?.length > 0 && (
            <button
              onClick={(e) => {
                e?.stopPropagation();
                handleToggle();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
          
          <div className={`p-2 rounded-lg border ${colorClasses?.[role?.color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              {role?.name}
            </h3>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>{role?.userCount} users</span>
              <span>Level {role?.level}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="text-xs text-gray-500">
            {role?.permissions?.length} permissions
          </div>
          
          <div className="relative">
            <button
              onClick={(e) => {
                e?.stopPropagation();
                setShowActions(!showActions);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            
            {showActions && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-10">
                <button
                  onClick={(e) => {
                    e?.stopPropagation();
                    onRoleEdit?.(role);
                    setShowActions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Role
                </button>
                <button
                  onClick={(e) => {
                    e?.stopPropagation();
                    onAddSubRole?.(role);
                    setShowActions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Sub-role
                </button>
                <button
                  onClick={(e) => {
                    e?.stopPropagation();
                    onRoleDelete?.(role);
                    setShowActions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Role
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Children */}
      {isExpanded && role?.children?.length > 0 && (
        <div className="mt-2 ml-6 space-y-2">
          {role?.children?.map((child) => (
            <RoleNode
              key={child?.id}
              role={child}
              level={level + 1}
              selectedRole={selectedRole}
              onRoleSelect={onRoleSelect}
              onRoleEdit={onRoleEdit}
              onRoleDelete={onRoleDelete}
              onAddSubRole={onAddSubRole}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function RoleHierarchyTree({
  roles,
  categories,
  selectedRole,
  onRoleSelect,
  onRoleUpdate
}) {
  const [draggedRole, setDraggedRole] = useState(null);

  const handleRoleEdit = (role) => {
    console.log('Edit role:', role);
    // Handle role editing
  };

  const handleRoleDelete = (role) => {
    if (confirm(`Are you sure you want to delete the "${role?.name}" role?`)) {
      console.log('Delete role:', role);
      onRoleUpdate?.();
    }
  };

  const handleAddSubRole = (parentRole) => {
    console.log('Add sub-role to:', parentRole);
    // Handle adding sub-role
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-medium text-gray-900">Role Hierarchy</h2>
          <p className="text-sm text-gray-500">
            Drag and drop roles to reorganize hierarchy. Role inheritance flows from parent to child.
          </p>
        </div>
        
        <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
          <Plus className="h-4 w-4 mr-2" />
          Add Root Role
        </button>
      </div>
      <div className="space-y-4">
        {roleHierarchy?.map((role) => (
          <RoleNode
            key={role?.id}
            role={role}
            selectedRole={selectedRole}
            onRoleSelect={onRoleSelect}
            onRoleEdit={handleRoleEdit}
            onRoleDelete={handleRoleDelete}
            onAddSubRole={handleAddSubRole}
          />
        ))}
      </div>
      {/* Role Details Panel */}
      {selectedRole && (
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-md font-medium text-gray-900 mb-4">
            Role Details: {selectedRole?.name}
          </h3>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-600">Level:</span>
              <span className="ml-2">{selectedRole?.level}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">Users:</span>
              <span className="ml-2">{selectedRole?.userCount}</span>
            </div>
            <div className="col-span-2">
              <span className="font-medium text-gray-600">Description:</span>
              <p className="mt-1 text-gray-700">{selectedRole?.description}</p>
            </div>
            <div className="col-span-2">
              <span className="font-medium text-gray-600">Permissions:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {selectedRole?.permissions?.map((permission) => (
                  <span
                    key={permission}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                  >
                    {permission}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}