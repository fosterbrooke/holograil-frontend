import React, { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import UsersMgmt from './UsersMgmt';
import Tabs from '../../components/accounts/overview/Tabs';
import { AdminDashboardTabStatus, TabItem } from '../../types/Tab';
import LicensesMgmt from './LicensesMgmt';
import InvoicesMgmt from './InvoicesMgmt';
import OrdersMgmt from './OrdersMgmt';
import Report from './Reports';
import AnalyticsMgmt from './AnalyticsMgmt';

const AdminDashbardTabs: TabItem[] = [
  { label: 'Report', path: '/accounts/overview/report', value: AdminDashboardTabStatus.REPORT },
  { label: 'Analytics', path: '/accounts/overview/analytics', value: AdminDashboardTabStatus.ANALYTICS },
  { label: 'Users', path: '/accounts/overview/users', value: AdminDashboardTabStatus.USERS },
  { label: 'Licenses', path: '/accounts/overview/licenses', value: AdminDashboardTabStatus.LICENSES },
  { label: 'Invoices', path: '/accounts/overview/invoices', value: AdminDashboardTabStatus.INVOICES },
  { label: 'Orders', path: '/accounts/overview/orders', value: AdminDashboardTabStatus.ORDERS },
]

const AdminDashboard: React.FC = () => {
  const targetTab = AdminDashbardTabs.find(tab => tab.path === window.location.pathname);
  const [activeTab, setActiveTab] = useState<TabItem>(targetTab || AdminDashbardTabs[0]);

  return (
    <div>
      <Tabs
        tabs={AdminDashbardTabs}
        activeTab={activeTab.value}
        onChange={setActiveTab}
      />
      
      <Routes>
        <Route path="/" element={<Navigate to="/accounts/overview/report" replace/>} />
        <Route path="/report" element={<Report />} />
        <Route path="/analytics" element={<AnalyticsMgmt />} />
        <Route path="/users" element={<UsersMgmt />} />
        <Route path="/licenses" element={<LicensesMgmt />} />
        <Route path="/invoices" element={<InvoicesMgmt />} />
        <Route path="/orders" element={<OrdersMgmt />} />
      </Routes>
    </div>
  );
};

export default AdminDashboard;
