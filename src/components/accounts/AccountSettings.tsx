import React from 'react';
import SettingsLayout from '../../layouts/SettingsLayout';
import { Route, Routes } from 'react-router-dom';
import InvoiceSettingsPage from './settings/InvoiceSettingsPage';
import UserManagementSettingsPage from './settings/UserManagementSettingsPage';
import NotificationMgmtPage from './settings/NotificationMgmtPage';

const AccountSettings: React.FC = () => {
  return (
    <SettingsLayout>
      <Routes>
        <Route path="/" element={<div>Select one item</div>} />
        <Route path="/notifications" element={<NotificationMgmtPage />} />
        <Route path="invoice" element={<InvoiceSettingsPage />} />
        <Route
          path="user-management"
          element={<UserManagementSettingsPage />}
        />
      </Routes>
    </SettingsLayout>
  );
};

export default AccountSettings;
