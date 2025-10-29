import { ErrorBoundary } from 'react-error-boundary';
import { BrowserRouter, Route, Routes as RouterRoutes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { GlobalDockProvider } from './contexts/GlobalDockContext';
import GlobalDock from './components/GlobalDock';
import FloatingLaunchpadBubble from './components/FloatingLaunchpadBubble';

// Import all pages
import AIInsightsPage from './pages/ai-insights';
import ComplianceMonitoring from './pages/compliance-monitoring';
import ExecutiveOverview from './pages/executive-overview';
import FinancialAnalytics from './pages/financial-analytics';
import MacOSLogin from './pages/MacOSLogin';
import MainLaunchpad from './pages/main-launchpad';
import ModulePerformance from './pages/module-performance';
import NotFound from './pages/NotFound';
import SaasPlatformConfiguration from './pages/saa-s-platform-configuration';
import SifenConfigurationManagement from './pages/sifen-configuration-management';
import SifenDocumentProcessing from './pages/sifen-document-processing';
import SifenElectronicInvoicing from './pages/sifen-electronic-invoicing';
import SifenAgentOrchestrator from './pages/sifen-agent-orchestrator';
import TenantOperations from './pages/tenant-operations';

// Import Contact Management pages
import ContactKardexTransactionHistory from './pages/contact-kardex-transaction-history';
import ContactManagementHub from './pages/contact-management-hub';
import ContactProfileDetails from './pages/contact-profile-details';

// Import Tenant User Management
import TenantUserManagement from './pages/tenant-user-management';

import TenantConfigurationPageBuilder from './pages/tenant-configuration-page-builder';
import TenantManagementDashboard from './pages/tenant-management-dashboard';

// Import Global User Catalog pages
import GlobalUserCatalog from './pages/global-user-catalog';
import RolePermissionManagement from './pages/role-permission-management';

import UserAssignmentAccessControl from './pages/user-assignment-access-control';

// Import Data Migration pages
import DataMigrationCatalog from './pages/data-migration-catalog';
import FieldMappingTransformation from './pages/field-mapping-transformation';
import MigrationProcessingMonitoring from './pages/migration-processing-monitoring';

export default function Routes() {
  return (
    <BrowserRouter>
      <GlobalDockProvider>
        <ErrorBoundary fallback={<div>Something went wrong</div>}>
          <ScrollToTop />
          <RouterRoutes>
          <Route path="/" element={<MacOSLogin />} />
          <Route path="/login" element={<MacOSLogin />} />
          <Route path="/main-launchpad" element={<MainLaunchpad />} />
          <Route path="/tenant-operations" element={<TenantOperations />} />
          <Route
            path="/sifen-configuration-management"
            element={<SifenConfigurationManagement />}
          />
          <Route path="/module-performance" element={<ModulePerformance />} />
          <Route path="/ai-insights" element={<AIInsightsPage />} />
          <Route path="/executive-overview" element={<ExecutiveOverview />} />
          <Route path="/sifen-electronic-invoicing" element={<SifenElectronicInvoicing />} />
          <Route path="/sifen-document-processing" element={<SifenDocumentProcessing />} />
          <Route path="/sifen-agent-orchestrator" element={<SifenAgentOrchestrator />} />
          <Route path="/financial-analytics" element={<FinancialAnalytics />} />
          <Route path="/compliance-monitoring" element={<ComplianceMonitoring />} />
          <Route path="/saa-s-platform-configuration" element={<SaasPlatformConfiguration />} />
          <Route path="/contact-management-hub" element={<ContactManagementHub />} />
          <Route path="/contact-profile-details" element={<ContactProfileDetails />} />
          <Route
            path="/contact-kardex-transaction-history"
            element={<ContactKardexTransactionHistory />}
          />
          <Route path="/tenant-user-management" element={<TenantUserManagement />} />
          <Route path="/tenant-management-dashboard" element={<TenantManagementDashboard />} />
          <Route
            path="/tenant-configuration-page-builder"
            element={<TenantConfigurationPageBuilder />}
          />
          <Route path="/global-user-catalog" element={<GlobalUserCatalog />} />
          <Route path="/role-permission-management" element={<RolePermissionManagement />} />
          <Route path="/user-assignment-access-control" element={<UserAssignmentAccessControl />} />
          <Route path="/data-migration-catalog" element={<DataMigrationCatalog />} />
          <Route path="/field-mapping-transformation" element={<FieldMappingTransformation />} />
          <Route
            path="/migration-processing-monitoring"
            element={<MigrationProcessingMonitoring />}
          />
          <Route path="*" element={<NotFound />} />
          </RouterRoutes>
        </ErrorBoundary>
        <GlobalDock />
        <FloatingLaunchpadBubble />
      </GlobalDockProvider>
    </BrowserRouter>
  );
}
