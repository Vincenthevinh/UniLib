import React from 'react';
import StaffLayout from './StaffLayout.jsx';

const navigation = [{ to: '/admin/users', label: 'User Management', code: 'SCR-02' }];
export default function AdminLayout() {
  return <StaffLayout role="Administrator" title="Administration" subtitle="Account & RBAC Control" home="/admin/users" navigation={navigation} />;
}
