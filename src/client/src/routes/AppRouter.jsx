// Baseline main (ede5ca6); N3 adds only the two circulation routes.
// If N1/N2 has merged, retain that router and use its existing Borrow/Return imports.
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import ReaderLayout from '../layouts/ReaderLayout';
import LibrarianLayout from '../layouts/LibrarianLayout';
import AdminLayout from '../layouts/AdminLayout';
import RequireRole from '../components/RequireRole';
import Login from '../pages/Login';
import Catalog from '../pages/reader/Catalog';
import BookDetail from '../pages/reader/BookDetail';
import Dashboard from '../pages/reader/Dashboard';
import States from '../pages/dev/States';
import Borrow from '../pages/librarian/Borrow';
import Return from '../pages/librarian/Return';

export default function AppRouter() {
  return (
    <Routes>
      {import.meta.env.DEV && <Route path="/dev/states" element={<States />} />}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route path="/reader" element={<RequireRole allowedRoles={['Reader']}><ReaderLayout /></RequireRole>}>
        <Route index element={<Navigate to="/reader/catalog" replace />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="books/:bookId" element={<BookDetail />} />
        <Route path="dashboard" element={<Dashboard />} />
      </Route>
      <Route path="/librarian" element={<RequireRole allowedRoles={['Librarian']}><LibrarianLayout /></RequireRole>}>
        <Route path="borrow" element={<Borrow />} />
        <Route path="return" element={<Return />} />
        {/* Other staff routes remain the responsibility of N1/N2 integration. */}
        <Route path="*" element={null} />
      </Route>
      <Route path="/admin/*" element={<RequireRole allowedRoles={['Administrator']}><AdminLayout /></RequireRole>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
