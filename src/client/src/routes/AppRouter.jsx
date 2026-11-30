<<<<<<< Updated upstream
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import ReaderLayout from "../layouts/ReaderLayout";
import LibrarianLayout from "../layouts/LibrarianLayout";
import AdminLayout from "../layouts/AdminLayout";
import RequireRole from "../components/RequireRole";

import Login from "../pages/Login";
import Catalog from "../pages/reader/Catalog";
import BookDetail from "../pages/reader/BookDetail";
import Dashboard from "../pages/reader/Dashboard";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* A2: SCR-01 Login */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* A2, A3, A4: Reader flow (SCR-05, SCR-06, SCR-11 + ReserveModal SCR-09) */}
      <Route
        path="/reader"
        element={
          <RequireRole allowedRoles={["Reader"]}>
            <ReaderLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="/reader/catalog" replace />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="books/:bookId" element={<BookDetail />} />
        <Route path="dashboard" element={<Dashboard />} />
      </Route>

      {/* Role entry routes guarded by RequireRole (A4) */}
      <Route
        path="/librarian/*"
        element={
          <RequireRole allowedRoles={["Librarian"]}>
            <LibrarianLayout />
          </RequireRole>
        }
      />
      <Route
        path="/admin/*"
        element={
          <RequireRole allowedRoles={["Administrator"]}>
            <AdminLayout />
          </RequireRole>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
=======
import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout.jsx';
import ReaderLayout from '../layouts/ReaderLayout.jsx';
import LibrarianLayout from '../layouts/LibrarianLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import RequireRole from '../components/RequireRole.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Login from '../pages/Login.jsx';
import Catalog from '../pages/reader/Catalog.jsx';
import BookDetail from '../pages/reader/BookDetail.jsx';
import Dashboard from '../pages/reader/Dashboard.jsx';
import StaffCatalog from '../pages/librarian/Catalog.jsx';
import Copies from '../pages/librarian/Copies.jsx';
import Borrow from '../pages/librarian/Borrow.jsx';
import Return from '../pages/librarian/Return.jsx';
import HoldShelf from '../pages/librarian/HoldShelf.jsx';
import Overdue from '../pages/librarian/Overdue.jsx';
import Users from '../pages/admin/Users.jsx';

function Forbidden() {
  const { user, logout } = useAuth();
  const home = { Reader: '/reader/catalog', Librarian: '/librarian/catalog', Administrator: '/admin/users' }[user?.role];
  const signIn = async () => {
    try { await logout(); } catch { /* local logout still completes */ }
    window.location.replace('/login');
  };
  return <main style={{ padding: 'var(--space-8)', maxWidth: 640, margin: '0 auto' }} aria-labelledby="forbidden-heading">
    <h1 id="forbidden-heading">403 · Access Forbidden</h1>
    <p>Your account does not have permission to access this resource.</p>
    {home && <p><Link className="ui-btn ui-btn--primary ui-btn--md" to={home}>Return to my workspace</Link></p>}
    <button type="button" className="ui-btn ui-btn--secondary ui-btn--md" onClick={signIn}>Sign in with another account</button>
  </main>;
}

export default function AppRouter() {
  return <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route element={<AuthLayout />}><Route path="/login" element={<Login />} /></Route>
    <Route path="/forbidden" element={<Forbidden />} />
    <Route path="/reader" element={<RequireRole allowedRoles={['Reader']}><ReaderLayout /></RequireRole>}>
      <Route index element={<Navigate to="catalog" replace />} />
      <Route path="catalog" element={<Catalog />} />
      <Route path="books/:bookId" element={<BookDetail />} />
      <Route path="dashboard" element={<Dashboard />} />
    </Route>
    <Route path="/librarian" element={<RequireRole allowedRoles={['Librarian']}><LibrarianLayout /></RequireRole>}>
      <Route index element={<Navigate to="catalog" replace />} />
      <Route path="catalog" element={<StaffCatalog />} />
      <Route path="copies" element={<Copies />} />
      <Route path="borrow" element={<Borrow />} />
      <Route path="return" element={<Return />} />
      <Route path="holds" element={<HoldShelf />} />
      <Route path="overdue" element={<Overdue />} />
      <Route path="search" element={<Navigate to="../catalog" replace />} />
      <Route path="*" element={<Navigate to="/librarian/catalog" replace />} />
    </Route>
    <Route path="/admin" element={<RequireRole allowedRoles={['Administrator']}><AdminLayout /></RequireRole>}>
      <Route index element={<Navigate to="users" replace />} />
      <Route path="users" element={<Users />} />
      <Route path="*" element={<Navigate to="/admin/users" replace />} />
    </Route>
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>;
>>>>>>> Stashed changes
}
