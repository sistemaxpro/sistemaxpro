import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ComplianceTable = ({ data, className = '' }) => {
  const [sortField, setSortField] = useState('complianceScore');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedData = [...data]?.sort((a, b) => {
    const aValue = a?.[sortField];
    const bValue = b?.[sortField];
    
    if (typeof aValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue?.localeCompare(bValue)
        : bValue?.localeCompare(aValue);
    }
    
    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
  });

  const paginatedData = sortedData?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(sortedData?.length / itemsPerPage);

  const getComplianceColor = (score) => {
    if (score >= 95) return 'text-success';
    if (score >= 80) return 'text-warning';
    return 'text-error';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'compliant': { color: 'bg-success/10 text-success border-success/20', label: 'Cumple' },
      'warning': { color: 'bg-warning/10 text-warning border-warning/20', label: 'Advertencia' },
      'violation': { color: 'bg-error/10 text-error border-error/20', label: 'Violación' },
      'pending': { color: 'bg-primary/10 text-primary border-primary/20', label: 'Pendiente' }
    };

    const config = statusConfig?.[status] || statusConfig?.pending;
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) {
      return <Icon name="ArrowUpDown" size={14} className="text-muted-foreground" />;
    }
    return (
      <Icon 
        name={sortDirection === 'asc' ? 'ArrowUp' : 'ArrowDown'} 
        size={14} 
        className="text-primary" 
      />
    );
  };

  return (
    <div className={`bg-card border border-border rounded-lg shadow-neumorphic-outset ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Estado de Cumplimiento por Tenant</h3>
            <p className="text-sm text-muted-foreground">Monitoreo regulatorio detallado</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" iconName="Download">
              Exportar
            </Button>
            <Button variant="outline" size="sm" iconName="Filter">
              Filtros
            </Button>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/30">
            <tr>
              <th className="text-left p-4 font-medium text-foreground">
                <button
                  onClick={() => handleSort('tenantName')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <span>Tenant</span>
                  <SortIcon field="tenantName" />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-foreground">
                <button
                  onClick={() => handleSort('complianceScore')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <span>Puntuación</span>
                  <SortIcon field="complianceScore" />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-foreground">
                <button
                  onClick={() => handleSort('invoicesProcessed')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <span>Facturas SIFEN</span>
                  <SortIcon field="invoicesProcessed" />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-foreground">
                <button
                  onClick={() => handleSort('certificateExpiry')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <span>Certificado</span>
                  <SortIcon field="certificateExpiry" />
                </button>
              </th>
              <th className="text-left p-4 font-medium text-foreground">Estado</th>
              <th className="text-left p-4 font-medium text-foreground">
                <button
                  onClick={() => handleSort('lastAudit')}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <span>Última Auditoría</span>
                  <SortIcon field="lastAudit" />
                </button>
              </th>
              <th className="text-right p-4 font-medium text-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData?.map((tenant) => (
              <tr key={tenant?.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                <td className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon name="Building" size={16} className="text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{tenant?.tenantName}</div>
                      <div className="text-sm text-muted-foreground">{tenant?.industry}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center space-x-2">
                    <span className={`text-lg font-semibold ${getComplianceColor(tenant?.complianceScore)}`}>
                      {tenant?.complianceScore}%
                    </span>
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          tenant?.complianceScore >= 95 ? 'bg-success' :
                          tenant?.complianceScore >= 80 ? 'bg-warning' : 'bg-error'
                        }`}
                        style={{ width: `${tenant?.complianceScore}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div>
                    <div className="font-medium text-foreground">
                      {tenant?.invoicesProcessed?.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {tenant?.invoicesPending} pendientes
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center space-x-2">
                    <Icon 
                      name="Calendar" 
                      size={14} 
                      className={tenant?.certificateExpiry <= 30 ? 'text-error' : 'text-muted-foreground'} 
                    />
                    <span className={`text-sm ${tenant?.certificateExpiry <= 30 ? 'text-error font-medium' : 'text-muted-foreground'}`}>
                      {tenant?.certificateExpiry} días
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  {getStatusBadge(tenant?.status)}
                </td>
                <td className="p-4">
                  <div className="text-sm text-muted-foreground">
                    {tenant?.lastAudit}
                  </div>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <Button variant="ghost" size="icon">
                      <Icon name="Eye" size={16} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Icon name="FileText" size={16} />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Icon name="MoreHorizontal" size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="p-4 border-t border-border flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, sortedData?.length)} de {sortedData?.length} registros
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Anterior
            </Button>
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceTable;