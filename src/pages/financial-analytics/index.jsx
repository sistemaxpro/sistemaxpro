import React, { useState } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import DashboardHeader from './components/DashboardHeader';
import RevenueKPICards from './components/RevenueKPICards';
import RevenueChart from './components/RevenueChart';
import PaymentMethodChart from './components/PaymentMethodChart';
import RenewalCalendar from './components/RenewalCalendar';
import FinancialTable from './components/FinancialTable';
import SIFENCompliance from './components/SIFENCompliance';

const FinancialAnalytics = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header 
        isCollapsed={sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
      />

      {/* Sidebar */}
      <Sidebar 
        isCollapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
      />

      {/* Main Content */}
      <main className={`pt-16 pb-20 lg:pb-8 transition-all duration-300 ${
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-70'
      }`}>
        <div className="p-6 max-w-[1600px] mx-auto">
          {/* Dashboard Header with Controls */}
          <DashboardHeader />

          {/* Revenue KPI Cards */}
          <RevenueKPICards />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-16 gap-8 mb-8">
            {/* Revenue Chart - 12 columns */}
            <div className="xl:col-span-12">
              <RevenueChart />
            </div>

            {/* Right Sidebar - 4 columns */}
            <div className="xl:col-span-4 space-y-6">
              <PaymentMethodChart />
              <RenewalCalendar />
            </div>
          </div>

          {/* Financial Table - Full Width */}
          <div className="mb-8">
            <FinancialTable />
          </div>

          {/* SIFEN Compliance Section - Full Width */}
          <SIFENCompliance />
        </div>
      </main>
    </div>
  );
};

export default FinancialAnalytics;